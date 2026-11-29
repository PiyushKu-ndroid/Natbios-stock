import React, { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SeoHead } from '../components/common/SeoHead';
import { CategoryTagBar } from '../components/gallery/CategoryTagBar';
import { DetailLightboxModal } from '../components/gallery/DetailLightboxModal';
import { GalleryFooter } from '../components/gallery/GalleryFooter';
import { GalleryHeader } from '../components/gallery/GalleryHeader';
import { GalleryHeroSearch } from '../components/gallery/GalleryHeroSearch';
import { MasonryGrid } from '../components/gallery/MasonryGrid';
import { useGalleryStore } from '../stores/useGalleryStore';

export const GalleryPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQ = (searchParams.get('q') ?? '').trim();

  const searchQuery = useGalleryStore((s) => s.searchQuery);
  const fetchTags = useGalleryStore((s) => s.fetchTags);
  const fetchAssets = useGalleryStore((s) => s.fetchAssets);
  const setSearchQuery = useGalleryStore((s) => s.setSearchQuery);
  const closeLightbox = useGalleryStore((s) => s.closeLightbox);

  const hydratedRef = useRef(false);

  // Sync mount & external ?q= URL changes (direct navigation, LandingHeader quick search, back/forward)
  useEffect(() => {
    if (!hydratedRef.current) {
      hydratedRef.current = true;
      useGalleryStore.setState({
        searchQuery: urlQ,
        activeTag: null,
        selectedAsset: null,
      });
      void fetchTags();
      void fetchAssets(true);
      return;
    }

    const currentStoreQ = useGalleryStore.getState().searchQuery.trim();
    if (urlQ !== currentStoreQ) {
      void setSearchQuery(urlQ);
    }
  }, [urlQ, fetchTags, fetchAssets, setSearchQuery]);

  // Sync store searchQuery -> URL ?q= (guarded against stale initial-mount closure)
  useEffect(() => {
    if (!hydratedRef.current) return;
    const trimmed = searchQuery.trim();
    const latestStoreQ = useGalleryStore.getState().searchQuery.trim();
    if (trimmed !== latestStoreQ) return;
    if (trimmed === urlQ) return;

    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (trimmed) {
          next.set('q', trimmed);
        } else {
          next.delete('q');
        }
        return next;
      },
      { replace: true }
    );
  }, [searchQuery, urlQ, setSearchParams]);

  // Close lightbox if navigating away from /gallery
  useEffect(() => {
    return () => {
      closeLightbox();
    };
  }, [closeLightbox]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-bbc-black">
      <SeoHead
        title="NATBIOS Stock Archive | India, in its wildest detail."
        description="Curated wildlife and natural history stock photography and 4K footage from India."
        path="/gallery"
      />
      <GalleryHeader sectionLabel="Stock Archive" />
      <GalleryHeroSearch />
      <CategoryTagBar />
      <div className="flex-1">
        <MasonryGrid />
      </div>
      <GalleryFooter />
      <DetailLightboxModal />
    </div>
  );
};

export default GalleryPage;
