import { supabase } from '../lib/supabase';
import type { Article } from '../types/database';

export const ARTICLES_PAGE_SIZE = 9;

export async function fetchPublished(params?: {
  page?: number;
  pageSize?: number;
  category?: string | null;
}): Promise<{ articles: Article[]; hasMore: boolean }> {
  const page = params?.page ?? 0;
  const pageSize = params?.pageSize ?? ARTICLES_PAGE_SIZE;
  const from = page * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('articles')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (params?.category && params.category.toLowerCase() !== 'all') {
    query = query.eq('category', params.category);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  const articles = (data ?? []) as Article[];
  return {
    articles,
    hasMore: articles.length === pageSize,
  };
}

export async function fetchLatest(limit = 3): Promise<Article[]> {
  const { articles } = await fetchPublished({ page: 0, pageSize: limit });
  return articles;
}

export async function fetchBySlug(slug: string): Promise<Article | null> {
  const { data, error } = await supabase
    .from('articles')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (data as Article | null) ?? null;
}

export async function fetchRelated(
  category: string,
  excludeId: string,
  limit = 3
): Promise<Article[]> {
  const { data, error } = await supabase
    .from('articles')
    .select('*')
    .eq('is_published', true)
    .eq('category', category)
    .neq('id', excludeId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as Article[];
}

export const articlesService = {
  ARTICLES_PAGE_SIZE,
  fetchPublished,
  fetchLatest,
  fetchBySlug,
  fetchRelated,
};
