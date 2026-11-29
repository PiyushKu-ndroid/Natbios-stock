import { supabase } from '../lib/supabase';
import type { GalleryAsset, GalleryTag } from '../types/database';

export const PAGE_SIZE = 24;

export function sanitizePostgrestSearch(raw: string): string {
  return raw
    .trim()
    .replace(/[,()\\]/g, ' ')
    .replace(/[%_]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatAssetPrice(priceCents: number): string {
  return priceCents > 0 ? `$${(priceCents / 100).toFixed(2)}` : 'Free';
}

export function formatFileBytes(bytes: number | null): string | null {
  if (bytes === null || bytes === undefined || Number.isNaN(bytes) || bytes <= 0) {
    return null;
  }
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

export async function fetchTags(): Promise<GalleryTag[]> {
  const { data, error } = await supabase
    .from('tags')
    .select('id, name, usage_count')
    .order('usage_count', { ascending: false })
    .limit(30);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as GalleryTag[];
}

export async function fetchAssets(params: {
  page: number;
  pageSize?: number;
  tag?: string | null;
  query?: string;
}): Promise<{ assets: GalleryAsset[]; hasMore: boolean }> {
  const pageSize = params.pageSize ?? PAGE_SIZE;
  const rawQuery = params.query?.trim() ?? '';
  const sanitized = sanitizePostgrestSearch(rawQuery);

  if (rawQuery.length > 0 && sanitized.length === 0) {
    return { assets: [], hasMore: false };
  }

  const from = params.page * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('assets_with_meta')
    .select('*')
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .range(from, to);

  if (params.tag && params.tag.toLowerCase() !== 'all') {
    query = query.contains('tags', [params.tag]);
  }

  if (sanitized.length > 0) {
    query = query.or(`title.ilike.%${sanitized}%,description.ilike.%${sanitized}%`);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  const assets = (data ?? []) as GalleryAsset[];
  return {
    assets,
    hasMore: assets.length === pageSize,
  };
}

export const galleryService = {
  PAGE_SIZE,
  sanitizePostgrestSearch,
  formatAssetPrice,
  formatFileBytes,
  fetchTags,
  fetchAssets,
};
