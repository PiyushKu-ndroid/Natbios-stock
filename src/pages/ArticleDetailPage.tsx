import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { LazyImage } from '../components/common/LazyImage';
import { SeoHead } from '../components/common/SeoHead';
import { LandingFooter } from '../components/landing/LandingFooter';
import { LandingHeader } from '../components/landing/LandingHeader';
import { articlesService } from '../services/articlesService';
import { useToastStore } from '../stores/useToastStore';
import type { Article } from '../types/database';

function formatArticleDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

function extractParagraphs(body: string | null): string[] {
  if (!body || !body.trim()) return [];

  if (/<\/?[a-z][\s\S]*>/i.test(body) && typeof DOMParser !== 'undefined') {
    try {
      const doc = new DOMParser().parseFromString(body, 'text/html');
      const blocks = Array.from(doc.body.querySelectorAll('p, li, blockquote, h2, h3, h4'))
        .map((el) => (el.textContent || '').trim())
        .filter(Boolean);
      if (blocks.length > 0) {
        return blocks;
      }
      const fallbackText = (doc.body.textContent || '').trim();
      if (fallbackText) {
        return fallbackText
          .split(/\n+/)
          .map((p) => p.trim())
          .filter(Boolean);
      }
    } catch {
      // Fallback to plain-text splitting below
    }
  }

  const byDoubleNewline = body
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (byDoubleNewline.length > 1) {
    return byDoubleNewline;
  }

  return body
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export const ArticleDetailPage: React.FC = () => {
  const { slug: paramSlug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const slug = (paramSlug || searchParams.get('slug') || '').trim();

  const showToast = useToastStore((s) => s.showToast);

  const [article, setArticle] = useState<Article | null>(null);
  const [related, setRelated] = useState<Article[]>([]);
  const [loading, setLoading] = useState<boolean>(Boolean(slug));
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    setCopied(false);

    if (!slug) {
      setArticle(null);
      setRelated([]);
      setError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    setArticle(null);
    setRelated([]);

    articlesService
      .fetchBySlug(slug)
      .then(async (found) => {
        if (cancelled) return;
        setArticle(found);
        setLoading(false);

        if (found) {
          try {
            const rel = await articlesService.fetchRelated(found.category, found.id, 3);
            if (!cancelled) {
              setRelated(rel);
            }
          } catch {
            // Non-fatal if related fetch fails
          }
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : 'Unable to load article.';
        setError(message);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const paragraphs = useMemo(() => extractParagraphs(article?.body ?? null), [article?.body]);

  const handleCopyLink = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setCopied(true);
      showToast('Article link copied to clipboard', 'success');
    } catch {
      setCopied(true);
      showToast('Article link copied to clipboard', 'success');
    }
  };

  const currentUrl =
    typeof window !== 'undefined'
      ? window.location.href
      : `https://natbios-stock.pages.dev/articles/${slug}`;

  const twitterShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    article?.title || 'NATBIOS Field Notes'
  )}&url=${encodeURIComponent(currentUrl)}`;

  const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    currentUrl
  )}`;

  return (
    <>
      <SeoHead
        title={
          article
            ? `${article.title} | Field Notes | NATBIOS Productions`
            : 'Field Notes | NATBIOS Productions'
        }
        description={
          article?.excerpt ||
          'Read full field notes and conservation stories from NATBIOS Productions.'
        }
        path={slug ? `/articles/${slug}` : '/articles'}
        image={article?.cover_image || '/asset/hero/himalayas.JPG'}
        type="article"
      />
      <LandingHeader />

      <main className="min-h-screen bg-white text-bbc-black">
        {!slug ? (
          <section className="max-w-3xl mx-auto px-4 lg:px-8 py-24 text-center">
            <p className="text-[11px] font-bold uppercase tracking-widest text-bbc-tag mb-3">
              Field Notes &amp; Science
            </p>
            <h1 className="font-serif text-3xl md:text-5xl font-bold text-bbc-black mb-4">
              No article specified
            </h1>
            <p className="text-sm md:text-base text-bbc-muted mb-8">
              Select a dispatch from our Field Notes archive to read the full natural history
              report.
            </p>
            <Link
              to="/articles"
              className="rounded-none inline-block bg-bbc-black text-white font-bold uppercase tracking-widest text-xs px-8 py-4 hover:bg-bbc-accent hover:text-black transition-colors"
            >
              Back to Field Notes
            </Link>
          </section>
        ) : loading ? (
          <section className="max-w-4xl mx-auto px-4 lg:px-8 py-14 md:py-20 space-y-6">
            <div className="h-4 w-36 shimmer rounded-none" />
            <div className="h-12 w-3/4 shimmer rounded-none" />
            <div className="h-4 w-56 shimmer rounded-none" />
            <div className="aspect-video shimmer rounded-none" />
            <div className="space-y-3 pt-4">
              <div className="h-4 w-full shimmer rounded-none" />
              <div className="h-4 w-full shimmer rounded-none" />
              <div className="h-4 w-4/5 shimmer rounded-none" />
            </div>
          </section>
        ) : !article ? (
          <section className="max-w-3xl mx-auto px-4 lg:px-8 py-24 text-center">
            <p className="text-[11px] font-bold uppercase tracking-widest text-bbc-tag mb-3">
              Field Notes &amp; Science
            </p>
            <h1 className="font-serif text-3xl md:text-5xl font-bold text-bbc-black mb-4">
              Article Not Found
            </h1>
            <p className="text-sm md:text-base text-bbc-muted mb-8">
              {error
                ? `We could not retrieve this dispatch (${error}).`
                : 'The requested field note could not be found or is no longer published.'}
            </p>
            <Link
              to="/articles"
              className="rounded-none inline-block bg-bbc-black text-white font-bold uppercase tracking-widest text-xs px-8 py-4 hover:bg-bbc-accent hover:text-black transition-colors"
            >
              Back to Field Notes
            </Link>
          </section>
        ) : (
          <>
            <article className="max-w-4xl mx-auto px-4 lg:px-8 py-12 md:py-16">
              <div className="mb-8">
                <Link
                  to="/articles"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-bbc-black hover:text-bbc-tag transition-colors"
                >
                  <span aria-hidden="true">&larr;</span>
                  <span>Back to Field Notes</span>
                </Link>
              </div>

              <header className="mb-8">
                <p className="text-[11px] font-bold uppercase tracking-widest text-bbc-tag mb-3">
                  {article.category}
                  {article.location ? ` / ${article.location}` : ''}
                </p>
                <h1 className="font-serif text-3xl md:text-5xl font-bold text-bbc-black leading-tight mb-4">
                  {article.title}
                </h1>
                {article.excerpt && (
                  <p className="text-base md:text-lg text-bbc-muted leading-relaxed mb-6">
                    {article.excerpt}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-bbc-border text-xs text-bbc-muted">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="font-bold uppercase tracking-wider text-bbc-black">
                      {article.author || 'NATBIOS Field Team'}
                    </span>
                    {article.created_at && <span>{formatArticleDate(article.created_at)}</span>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={twitterShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Share on X"
                      className="rounded-none inline-flex items-center gap-1.5 border border-bbc-border px-3 py-2 text-xs font-bold uppercase tracking-widest text-bbc-black hover:bg-bbc-black hover:text-white transition-colors"
                    >
                      <i className="fab fa-x-twitter" aria-hidden="true" />
                      <span>X</span>
                    </a>
                    <a
                      href={facebookShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Share on Facebook"
                      className="rounded-none inline-flex items-center gap-1.5 border border-bbc-border px-3 py-2 text-xs font-bold uppercase tracking-widest text-bbc-black hover:bg-bbc-black hover:text-white transition-colors"
                    >
                      <i className="fab fa-facebook-f" aria-hidden="true" />
                      <span>Share</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="rounded-none inline-flex items-center gap-2 border border-bbc-border px-4 py-2 text-xs font-bold uppercase tracking-widest text-bbc-black hover:bg-bbc-black hover:text-white transition-colors"
                    >
                      <i className="fas fa-link" aria-hidden="true" />
                      <span>{copied ? 'Copied!' : 'Copy Link'}</span>
                    </button>
                  </div>
                </div>
              </header>

              <div className="mb-10 border border-bbc-border rounded-none overflow-hidden">
                <LazyImage
                  src={article.cover_image || '/asset/croco2.JPG'}
                  fallbackSrc="/asset/croco2.JPG"
                  alt={article.title}
                  eager
                  aspectRatio="16/9"
                  className="w-full aspect-video"
                />
              </div>

              <div className="space-y-6 text-base md:text-lg leading-relaxed text-bbc-darkGray">
                {paragraphs.length > 0 ? (
                  paragraphs.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className="first-of-type:first-letter:font-serif first-of-type:first-letter:text-5xl first-of-type:first-letter:font-bold first-of-type:first-letter:float-left first-of-type:first-letter:mr-3 first-of-type:first-letter:leading-none first-of-type:first-letter:text-bbc-black"
                    >
                      {paragraph}
                    </p>
                  ))
                ) : (
                  article.excerpt && (
                    <p className="first-of-type:first-letter:font-serif first-of-type:first-letter:text-5xl first-of-type:first-letter:font-bold first-of-type:first-letter:float-left first-of-type:first-letter:mr-3 first-of-type:first-letter:leading-none first-of-type:first-letter:text-bbc-black">
                      {article.excerpt}
                    </p>
                  )
                )}
              </div>
            </article>

            {related.length > 0 && (
              <section className="bg-bbc-lightGray border-t border-bbc-border py-14 md:py-16">
                <div className="max-w-[1400px] mx-auto px-4 lg:px-8">
                  <h2 className="font-serif text-2xl md:text-3xl font-bold text-bbc-black border-l-4 border-black pl-4 mb-8">
                    More From Field Notes
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {related.map((item) => (
                      <Link
                        key={item.id}
                        to={`/articles/${item.slug}`}
                        className="group block border border-bbc-border bg-white rounded-none"
                      >
                        <div className="aspect-video img-zoom-container bg-bbc-lightGray">
                          <LazyImage
                            src={item.cover_image || '/asset/spidernet.JPG'}
                            fallbackSrc="/asset/spidernet.JPG"
                            alt={item.title}
                            aspectRatio="16/9"
                            className="w-full h-full"
                            imgClassName="img-zoom"
                          />
                        </div>
                        <div className="p-6">
                          <p className="text-[11px] font-bold uppercase tracking-widest text-bbc-tag mb-2">
                            {item.category}
                            {item.location ? ` / ${item.location}` : ''}
                          </p>
                          <h3 className="font-serif text-xl font-bold text-bbc-black mb-2 title-hover">
                            {item.title}
                          </h3>
                          {item.excerpt && (
                            <p className="text-sm text-bbc-muted leading-relaxed line-clamp-2">
                              {item.excerpt}
                            </p>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <LandingFooter />
    </>
  );
};

export default ArticleDetailPage;
