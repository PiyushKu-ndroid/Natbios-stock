import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LazyImage } from '../components/common/LazyImage';
import { SeoHead } from '../components/common/SeoHead';
import { LandingFooter } from '../components/landing/LandingFooter';
import { LandingHeader } from '../components/landing/LandingHeader';
import { ARTICLES_PAGE_SIZE, articlesService } from '../services/articlesService';
import type { Article } from '../types/database';

function formatArticleDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

export const ArticlesPage: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [page, setPage] = useState<number>(0);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const requestIdRef = useRef(0);

  const loadArticles = useCallback(async (category: string, nextPage: number) => {
    const reqId = ++requestIdRef.current;

    if (nextPage === 0) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }
    setError(null);

    try {
      const result = await articlesService.fetchPublished({
        page: nextPage,
        pageSize: ARTICLES_PAGE_SIZE,
        category: category === 'All' ? null : category,
      });

      if (reqId !== requestIdRef.current) return;

      if (nextPage === 0) {
        setArticles(result.articles);
      } else {
        setArticles((prev) => {
          const map = new Map<string, Article>();
          for (const item of prev) map.set(item.id, item);
          for (const item of result.articles) map.set(item.id, item);
          return Array.from(map.values());
        });
      }

      if (category === 'All') {
        setAvailableCategories((prev) => {
          const merged = new Set(prev);
          for (const item of result.articles) {
            if (item.category && item.category.trim()) {
              merged.add(item.category.trim());
            }
          }
          return Array.from(merged);
        });
      }

      setPage(nextPage);
      setHasMore(result.hasMore);
    } catch (err: unknown) {
      if (reqId !== requestIdRef.current) return;
      const message = err instanceof Error ? err.message : 'Unable to load articles.';
      setError(message);
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadArticles(activeCategory, 0);
  }, [activeCategory, loadArticles]);

  const handleCategoryChange = (cat: string) => {
    if (cat === activeCategory) return;
    setActiveCategory(cat);
  };

  const handleLoadMore = () => {
    if (loading || loadingMore || !hasMore) return;
    void loadArticles(activeCategory, page + 1);
  };

  const categories = ['All', ...availableCategories];
  const featured = articles[0];
  const gridArticles = articles.slice(1);

  return (
    <>
      <SeoHead
        title="Field Notes & Science | NATBIOS Productions"
        description="Dispatches, conservation field notes, and natural history science from NATBIOS Productions."
        path="/articles"
      />
      <LandingHeader />

      <main className="min-h-screen bg-white text-bbc-black">
        <section className="border-b border-bbc-border bg-bbc-lightGray py-14 md:py-20">
          <div className="max-w-[1400px] mx-auto px-4 lg:px-8">
            <p className="text-[11px] font-bold uppercase tracking-widest text-bbc-tag mb-2">
              NATBIOS Editorial
            </p>
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-bbc-black border-l-4 border-black pl-4 mb-4">
              Field Notes &amp; Science
            </h1>
            <p className="text-bbc-muted text-sm md:text-base max-w-2xl pl-5">
              Dispatches, natural history observations, and conservation science from Eastern
              India&apos;s rivers, forests, and plateaus.
            </p>
          </div>
        </section>

        <section
          aria-label="Category filter"
          className="sticky top-16 md:top-20 z-[40] bg-white/95 backdrop-blur-md border-b border-bbc-border"
        >
          <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-4 flex items-center gap-2 overflow-x-auto scrollbar-none">
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`rounded-none shrink-0 px-4 py-2 text-xs font-bold uppercase tracking-widest border transition-colors ${
                    isActive
                      ? 'bg-bbc-black text-white border-bbc-black'
                      : 'bg-white text-bbc-darkGray border-bbc-border hover:border-bbc-black hover:text-black'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </section>

        <section className="max-w-[1400px] mx-auto px-4 lg:px-8 py-12 md:py-16">
          {loading ? (
            <div className="space-y-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 border border-bbc-border rounded-none">
                <div className="lg:col-span-7 aspect-video shimmer rounded-none" />
                <div className="lg:col-span-5 p-8 space-y-4">
                  <div className="h-4 w-32 shimmer rounded-none" />
                  <div className="h-8 w-3/4 shimmer rounded-none" />
                  <div className="h-4 w-full shimmer rounded-none" />
                  <div className="h-4 w-5/6 shimmer rounded-none" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className="border border-bbc-border rounded-none">
                    <div className="aspect-[16/10] shimmer rounded-none" />
                    <div className="p-6 space-y-3">
                      <div className="h-3 w-28 shimmer rounded-none" />
                      <div className="h-6 w-3/4 shimmer rounded-none" />
                      <div className="h-4 w-full shimmer rounded-none" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : error && articles.length === 0 ? (
            <div className="border border-bbc-border bg-bbc-lightGray p-12 text-center rounded-none">
              <p className="font-serif text-2xl font-bold text-bbc-black mb-2">
                Unable to load articles
              </p>
              <p className="text-sm text-bbc-muted mb-6">{error}</p>
              <button
                type="button"
                onClick={() => void loadArticles(activeCategory, 0)}
                className="rounded-none bg-bbc-black text-white font-bold uppercase tracking-widest text-xs px-6 py-3 hover:bg-bbc-accent hover:text-black transition-colors"
              >
                Retry
              </button>
            </div>
          ) : articles.length === 0 ? (
            <div className="border border-bbc-border bg-bbc-lightGray p-12 text-center rounded-none">
              <p className="font-serif text-2xl font-bold text-bbc-black mb-2">
                No articles published yet
              </p>
              <p className="text-sm text-bbc-muted mb-6">
                No dispatches matched this filter. Try viewing all field notes.
              </p>
              {activeCategory !== 'All' && (
                <button
                  type="button"
                  onClick={() => handleCategoryChange('All')}
                  className="rounded-none bg-bbc-black text-white font-bold uppercase tracking-widest text-xs px-6 py-3 hover:bg-bbc-accent hover:text-black transition-colors"
                >
                  View All Categories
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-12">
              {featured && (
                <Link
                  to={`/articles/${featured.slug}`}
                  className="group grid grid-cols-1 lg:grid-cols-12 border border-bbc-border bg-white rounded-none"
                >
                  <div className="lg:col-span-7 relative aspect-video img-zoom-container bg-bbc-lightGray">
                    <LazyImage
                      src={featured.cover_image || '/asset/croco2.JPG'}
                      fallbackSrc="/asset/croco2.JPG"
                      alt={featured.title}
                      eager
                      aspectRatio="16/9"
                      className="w-full h-full"
                      imgClassName="img-zoom"
                    />
                    <span className="absolute top-4 left-4 bg-bbc-black text-bbc-accent text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-none z-[2]">
                      Featured
                    </span>
                  </div>

                  <div className="lg:col-span-5 p-8 md:p-10 flex flex-col justify-center">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-bbc-tag mb-2">
                      {featured.category}
                      {featured.location ? ` / ${featured.location}` : ''}
                    </p>
                    <h2 className="font-serif text-2xl md:text-3xl font-bold text-bbc-black mb-4 title-hover">
                      {featured.title}
                    </h2>
                    {featured.excerpt && (
                      <p className="text-sm md:text-base text-bbc-muted leading-relaxed mb-6 line-clamp-3">
                        {featured.excerpt}
                      </p>
                    )}
                    <div className="flex items-center justify-between text-xs text-bbc-muted pt-4 border-t border-bbc-border">
                      <span>{featured.author || 'NATBIOS Field Team'}</span>
                      <span>{formatArticleDate(featured.created_at)}</span>
                    </div>
                  </div>
                </Link>
              )}

              {gridArticles.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {gridArticles.map((art) => (
                    <Link
                      key={art.id}
                      to={`/articles/${art.slug}`}
                      className="group flex flex-col justify-between border border-bbc-border bg-white rounded-none"
                    >
                      <div>
                        <div className="aspect-[16/10] img-zoom-container bg-bbc-lightGray">
                          <LazyImage
                            src={art.cover_image || '/asset/spidernet.JPG'}
                            fallbackSrc="/asset/spidernet.JPG"
                            alt={art.title}
                            aspectRatio="16/10"
                            className="w-full h-full"
                            imgClassName="img-zoom"
                          />
                        </div>
                        <div className="p-6">
                          <p className="text-[11px] font-bold uppercase tracking-widest text-bbc-tag mb-2">
                            {art.category}
                            {art.location ? ` / ${art.location}` : ''}
                          </p>
                          <h3 className="font-serif text-xl font-bold text-bbc-black mb-3 title-hover">
                            {art.title}
                          </h3>
                          {art.excerpt && (
                            <p className="text-sm text-bbc-muted leading-relaxed line-clamp-3">
                              {art.excerpt}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="px-6 py-4 border-t border-bbc-border flex items-center justify-between text-xs text-bbc-muted">
                        <span>{art.author || 'NATBIOS Field Team'}</span>
                        <span>{formatArticleDate(art.created_at)}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {hasMore && (
                <div className="pt-4 text-center">
                  <button
                    type="button"
                    disabled={loadingMore}
                    onClick={handleLoadMore}
                    className="rounded-none bg-bbc-black text-white font-bold uppercase tracking-widest text-xs px-8 py-4 hover:bg-bbc-accent hover:text-black transition-colors disabled:opacity-60"
                  >
                    {loadingMore ? 'Loading...' : 'Load More Articles'}
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <LandingFooter />
    </>
  );
};

export default ArticlesPage;
