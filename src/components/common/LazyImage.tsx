import React, { useEffect, useRef, useState } from 'react';

const SAFE_SVG_FALLBACK =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Crect width='800' height='600' fill='%23141414'/%3E%3Ctext x='50%25' y='50%25' fill='%23a4ea64' font-family='sans-serif' font-size='20' text-anchor='middle'%3ENATBIOS%3C/text%3E%3C/svg%3E";

export interface LazyImageProps {
  src: string;
  alt: string;
  fallbackSrc?: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
  aspectRatio?: string;
  onImageLoad?: () => void;
}

export const LazyImage: React.FC<LazyImageProps> = ({
  src,
  alt,
  fallbackSrc = '/asset/foggyforest.JPG',
  className = '',
  imgClassName = '',
  eager = false,
  aspectRatio,
  onImageLoad,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const initialSrc = src && src.trim().length > 0 ? src : fallbackSrc;
  const [inView, setInView] = useState<boolean>(
    () => eager || typeof IntersectionObserver === 'undefined'
  );
  const [currentSrc, setCurrentSrc] = useState<string>(initialSrc);
  const [fallbackStage, setFallbackStage] = useState<0 | 1 | 2>(
    src && src.trim().length > 0 ? 0 : 1
  );
  const [loaded, setLoaded] = useState<boolean>(false);

  useEffect(() => {
    const nextSrc = src && src.trim().length > 0 ? src : fallbackSrc;
    setCurrentSrc(nextSrc);
    setFallbackStage(src && src.trim().length > 0 ? 0 : 1);
    setLoaded(false);
  }, [src, fallbackSrc]);

  useEffect(() => {
    if (eager) {
      setInView(true);
      return;
    }
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: '250px', threshold: 0.01 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [eager]);

  const promoteFallback = () => {
    if (fallbackStage === 0 && fallbackSrc && currentSrc !== fallbackSrc) {
      setFallbackStage(1);
      setCurrentSrc(fallbackSrc);
      setLoaded(false);
      return;
    }
    if (fallbackStage < 2 && currentSrc !== SAFE_SVG_FALLBACK) {
      setFallbackStage(2);
      setCurrentSrc(SAFE_SVG_FALLBACK);
      setLoaded(false);
    }
  };

  useEffect(() => {
    if (!inView) return;
    const img = imgRef.current;
    if (!img || !img.complete) return;

    if (img.naturalWidth > 0) {
      setLoaded(true);
      onImageLoad?.();
    } else {
      promoteFallback();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, currentSrc]);

  const handleLoad = () => {
    const img = imgRef.current;
    if (img && img.naturalWidth === 0) {
      promoteFallback();
      return;
    }
    setLoaded(true);
    onImageLoad?.();
  };

  const handleError = () => {
    promoteFallback();
  };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-none bg-bbc-lightGray ${className}`}
      style={aspectRatio ? { aspectRatio } : undefined}
    >
      {!loaded && <div aria-hidden="true" className="absolute inset-0 shimmer" />}
      <img
        ref={imgRef}
        src={inView ? currentSrc : undefined}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={handleLoad}
        onError={handleError}
        className={`block w-full h-full object-cover rounded-none transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${imgClassName}`}
      />
    </div>
  );
};

export default LazyImage;
