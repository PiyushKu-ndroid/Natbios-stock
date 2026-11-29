import { create } from 'zustand';
import { galleryService } from '../services/galleryService';
import type { GalleryAsset, GalleryTag } from '../types/database';

interface GalleryState {
  assets: GalleryAsset[];
  tags: GalleryTag[];
  activeTag: string | null;
  searchQuery: string;
  page: number;
  hasMore: boolean;
  loading: boolean;
  error: string | null;
  selectedAsset: GalleryAsset | null;
  fetchTags: (force?: boolean) => Promise<void>;
  fetchAssets: (reset?: boolean) => Promise<void>;
  setActiveTag: (tag: string | null) => Promise<void>;
  setSearchQuery: (query: string) => Promise<void>;
  loadMore: () => Promise<void>;
  openLightbox: (asset: GalleryAsset) => void;
  closeLightbox: () => void;
}

let requestCounter = 0;

export const useGalleryStore = create<GalleryState>((set, get) => ({
  assets: [],
  tags: [],
  activeTag: null,
  searchQuery: '',
  page: 0,
  hasMore: true,
  loading: false,
  error: null,
  selectedAsset: null,

  fetchTags: async (force = false) => {
    if (!force && get().tags.length > 0) {
      return;
    }
    try {
      const tags = await galleryService.fetchTags();
      set({ tags });
    } catch {
      // Non-fatal: gallery still works with ALL filter
    }
  },

  fetchAssets: async (reset = false) => {
    const requestId = ++requestCounter;
    const targetPage = reset ? 0 : get().page + 1;

    set({
      loading: true,
      error: null,
      ...(reset ? { assets: [], page: 0 } : {}),
    });

    try {
      const { activeTag, searchQuery } = get();
      const { assets: fetched, hasMore } = await galleryService.fetchAssets({
        page: targetPage,
        tag: activeTag,
        query: searchQuery,
      });

      if (requestId !== requestCounter) {
        return;
      }

      set((state) => ({
        assets: reset ? fetched : [...state.assets, ...fetched],
        page: targetPage,
        hasMore,
        loading: false,
        error: null,
      }));
    } catch (err) {
      if (requestId !== requestCounter) {
        return;
      }
      const message = err instanceof Error ? err.message : 'Failed to load stock assets.';
      set({
        loading: false,
        error: message,
      });
    }
  },

  setActiveTag: async (tag) => {
    const normalized = !tag || tag.trim() === '' || tag.trim().toLowerCase() === 'all' ? null : tag;
    set({ activeTag: normalized });
    await get().fetchAssets(true);
  },

  setSearchQuery: async (query) => {
    set({ searchQuery: query });
    await get().fetchAssets(true);
  },

  loadMore: async () => {
    const { loading, hasMore } = get();
    if (loading || !hasMore) {
      return;
    }
    await get().fetchAssets(false);
  },

  openLightbox: (asset) => {
    set({ selectedAsset: asset });
  },

  closeLightbox: () => {
    set({ selectedAsset: null });
  },
}));
