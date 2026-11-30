import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FEATURED_PHENOMENON, HABITATS } from '../../data/landingData';
import { articlesService } from '../../services/articlesService';
import type { Article } from '../../types/database';
import { LazyImage } from '../common/LazyImage';
import { RevealSection } from '../common/RevealSection';

export const NatureHabitats: React.FC = () => {
  const [cmsHabitats, setCmsHabitats] = useState<Article[]>([]);

  useEffect(() => {
    let cancelled = false;
    articlesService
      .fetchPublished({ page: 0, pageSize: 6, category: 'Habitats' })
      .then((res) => {
        if (!cancelled) setCmsHabitats(res.articles);
      })
      .catch(() => {
        // Fallback to static habitats only
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith('#')) return;
    e.preventDefault();
    const el = document.getElementById(href.slice(1));
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="nature" className="bg-bbc-lightGray border-y border-bbc-border py-16 md:py-24">
      <RevealSection className="max-w-[1400px] mx-auto px-4 lg:px-8">
        <div className="mb-12 max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-widest text-bbc-tag mb-2">
            Nature
          </p>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-bbc-black border-l-4 border-black pl-4 mb-3">
            Habitats of the East
          </h2>
          <p className="text-bbc-muted text-sm md:text-base pl-5">
            From the seasonal floodplains of the Ganges to the ancient Kaimur hills, explore the
            three distinct worlds we document.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {cmsHabitats.map((item) => (
            <Link
              key={item.id}
              to={`/articles/${item.slug}`}
              className="group block bg-white border border-bbc-border rounded-none hover:border-bbc-black transition-colors"
            >
              <div className="aspect-[3/4] img-zoom-container">
                <LazyImage
                  src={item.cover_image || '/asset/foggyforest.JPG'}
                  fallbackSrc="/asset/foggyforest.JPG"
                  alt={item.title}
                  aspectRatio="3/4"
                  className="w-full h-full"
                  imgClassName="img-zoom"
                />
              </div>
              <div className="p-6">
                <h3 className="font-serif text-xl font-bold text-bbc-black mb-2 title-hover">
                  {item.title}
                </h3>
                <p className="text-sm text-bbc-muted leading-relaxed line-clamp-3">
                  {item.excerpt || 'Explore this habitat field report from NATBIOS.'}
                </p>
              </div>
            </Link>
          ))}

          {HABITATS.map((habitat) => (
            <Link
              key={habitat.id}
              to={`/explore/${habitat.id}`}
              className="group block bg-white border border-bbc-border rounded-none hover:border-bbc-black transition-colors"
            >
              <div className="aspect-[3/4] img-zoom-container">
                <LazyImage
                  src={habitat.imageUrl}
                  fallbackSrc={habitat.fallbackSrc}
                  alt={habitat.alt}
                  aspectRatio="3/4"
                  className="w-full h-full"
                  imgClassName="img-zoom"
                />
              </div>
              <div className="p-6">
                <h3 className="font-serif text-xl font-bold text-bbc-black mb-2 title-hover">
                  {habitat.title}
                </h3>
                <p className="text-sm text-bbc-muted leading-relaxed">{habitat.description}</p>
              </div>
            </Link>
          ))}
        </div>

        <div className="bg-white border border-bbc-border grid grid-cols-1 lg:grid-cols-2 rounded-none">
          <div className="img-zoom-container aspect-video lg:aspect-auto">
            <LazyImage
              src={FEATURED_PHENOMENON.imageUrl}
              fallbackSrc={FEATURED_PHENOMENON.fallbackSrc}
              alt={FEATURED_PHENOMENON.alt}
              className="w-full h-full min-h-[240px]"
              imgClassName="img-zoom"
            />
          </div>
          <div className="p-8 md:p-12 flex flex-col justify-center">
            <p className="text-[11px] font-bold uppercase tracking-widest text-bbc-tag mb-2">
              {FEATURED_PHENOMENON.eyebrow}
            </p>
            <h3 className="font-serif text-2xl md:text-3xl font-bold text-bbc-black mb-4">
              {FEATURED_PHENOMENON.title}
            </h3>
            <p className="text-sm md:text-base text-bbc-muted leading-relaxed mb-6">
              {FEATURED_PHENOMENON.description}
            </p>
            <div>
              <a
                href={FEATURED_PHENOMENON.ctaHref}
                onClick={(e) => handleAnchor(e, FEATURED_PHENOMENON.ctaHref)}
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-bbc-black border-b-2 border-black pb-1 hover:text-bbc-tag transition-colors"
              >
                <span>{FEATURED_PHENOMENON.ctaLabel}</span>
                <i className="fas fa-arrow-right text-[10px]" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </RevealSection>
    </section>
  );
};

export default NatureHabitats;
