import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { articlesService } from '../../services/articlesService';
import type { Article } from '../../types/database';
import { LazyImage } from '../common/LazyImage';
import { RevealSection } from '../common/RevealSection';

export const FieldNotesSection: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    articlesService
      .fetchPublished({ page: 0, pageSize: 12 })
      .then((res) => {
        if (!cancelled) {
          const onlyArticles = res.articles
            .filter((a) => a.category !== 'Habitats' && a.category !== 'Wildlife')
            .slice(0, 3);
          setArticles(onlyArticles);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'Unable to load articles.';
          setError(message);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const featured = articles[0];
  const secondary = articles.slice(1, 3);

  return (
    <section id="articles" className="bg-white border-b border-bbc-border py-16 md:py-24">
      <RevealSection className="max-w-[1400px] mx-auto px-4 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-bbc-black border-l-4 border-black pl-4">
            Field Notes &amp; Science
          </h2>
          <Link
            to="/articles"
            className="text-xs font-bold uppercase tracking-widest text-bbc-black border-b-2 border-black pb-1 hover:text-bbc-tag transition-colors shrink-0 self-start sm:self-auto"
          >
            View All Articles
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 border border-bbc-border rounded-none">
              <div className="aspect-video shimmer rounded-none" />
              <div className="p-6 md:p-8 space-y-3">
                <div className="h-7 w-2/3 shimmer rounded-none" />
                <div className="h-4 w-full shimmer rounded-none" />
                <div className="h-4 w-5/6 shimmer rounded-none" />
              </div>
            </div>
            <div className="lg:col-span-5 flex flex-col gap-6">
              {[0, 1].map((idx) => (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row border border-bbc-border rounded-none flex-1"
                >
                  <div className="sm:w-[240px] aspect-video sm:aspect-auto sm:min-h-[160px] shimmer rounded-none shrink-0" />
                  <div className="p-5 flex-1 space-y-2.5">
                    <div className="h-3 w-1/2 shimmer rounded-none" />
                    <div className="h-5 w-3/4 shimmer rounded-none" />
                    <div className="h-4 w-full shimmer rounded-none" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : articles.length === 0 ? (
          <div className="border border-bbc-border bg-bbc-lightGray p-10 text-center text-sm text-bbc-muted rounded-none">
            {error ? `Unable to load field notes: ${error}` : 'No articles published yet.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {featured && (
              <div className="lg:col-span-7">
                <Link
                  to={`/articles/${featured.slug}`}
                  className="group block border border-bbc-border bg-white rounded-none h-full"
                >
                  <div className="relative aspect-video img-zoom-container bg-bbc-lightGray">
                    <LazyImage
                      src={featured.cover_image || '/asset/croco2.JPG'}
                      fallbackSrc="/asset/croco2.JPG"
                      alt={featured.title}
                      aspectRatio="16/9"
                      className="w-full h-full"
                      imgClassName="img-zoom"
                    />
                    <span className="absolute top-4 left-4 bg-bbc-black text-bbc-accent text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-none z-[2]">
                      {featured.category}
                      {featured.location ? ` / ${featured.location}` : ''}
                    </span>
                  </div>
                  <div className="p-6 md:p-8">
                    <h3 className="font-serif text-2xl md:text-3xl font-bold text-bbc-black mb-3 title-hover">
                      {featured.title}
                    </h3>
                    {featured.excerpt && (
                      <p className="text-sm md:text-base text-bbc-muted leading-relaxed line-clamp-3">
                        {featured.excerpt}
                      </p>
                    )}
                  </div>
                </Link>
              </div>
            )}

            {secondary.length > 0 && (
              <div className="lg:col-span-5 flex flex-col gap-6">
                {secondary.map((art) => (
                  <Link
                    key={art.id}
                    to={`/articles/${art.slug}`}
                    className="group flex flex-col sm:flex-row border border-bbc-border bg-white rounded-none flex-1"
                  >
                    <div className="sm:w-[240px] shrink-0 aspect-video sm:aspect-auto img-zoom-container bg-bbc-lightGray">
                      <LazyImage
                        src={art.cover_image || '/asset/spidernet.JPG'}
                        fallbackSrc="/asset/spidernet.JPG"
                        alt={art.title}
                        className="w-full h-full sm:min-h-[160px]"
                        imgClassName="img-zoom"
                      />
                    </div>
                    <div className="p-5 md:p-6 flex flex-col justify-center">
                      <p className="text-[11px] font-bold uppercase tracking-widest text-bbc-tag mb-1.5">
                        {art.category}
                        {art.location ? ` / ${art.location}` : ''}
                      </p>
                      <h4 className="font-serif text-lg md:text-xl font-bold text-bbc-black mb-2 title-hover">
                        {art.title}
                      </h4>
                      {art.excerpt && (
                        <p className="text-sm text-bbc-muted leading-relaxed line-clamp-2">
                          {art.excerpt}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </RevealSection>
    </section>
  );
};

export default FieldNotesSection;
