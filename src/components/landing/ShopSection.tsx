import React from 'react';
import { STORE_PRODUCTS } from '../../data/landingData';
import { useToastStore } from '../../stores/useToastStore';
import { LazyImage } from '../common/LazyImage';
import { MagneticButton } from '../common/MagneticButton';
import { RevealSection } from '../common/RevealSection';

export const ShopSection: React.FC = () => {
  const showToast = useToastStore((s) => s.showToast);

  return (
    <section id="shop" className="bg-white border-y border-bbc-border py-16 md:py-24">
      <RevealSection className="max-w-[1400px] mx-auto px-4 lg:px-8">
        <div className="flex items-end justify-between mb-10 gap-4">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-bbc-black border-l-4 border-black pl-4">
            From The Store
          </h2>
          <a
            href="#shop"
            onClick={(e) => {
              e.preventDefault();
              showToast('Full store catalog coming soon', 'info');
            }}
            className="text-xs font-bold uppercase tracking-widest text-bbc-black border-b-2 border-black pb-1 hover:text-bbc-tag transition-colors shrink-0"
          >
            View All
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STORE_PRODUCTS.map((product) => (
            <article
              key={product.id}
              className="group border border-bbc-border bg-white rounded-none flex flex-col justify-between"
            >
              <div className="aspect-square img-zoom-container">
                <LazyImage
                  src={product.imageUrl}
                  fallbackSrc={product.fallbackSrc}
                  alt={product.title}
                  aspectRatio="1/1"
                  className="w-full h-full"
                  imgClassName="img-zoom"
                />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-bbc-tag mb-1.5">
                    {product.category}
                  </p>
                  <h3 className="font-serif text-lg font-bold text-bbc-black mb-2 title-hover">
                    {product.title}
                  </h3>
                  <p className="text-sm font-bold text-bbc-black mb-4">{product.priceFormatted}</p>
                </div>

                <MagneticButton
                  type="button"
                  onClick={() =>
                    showToast(
                      `Stripe Checkout Started — ${product.title} (${product.priceFormatted}) reserved`,
                      'success'
                    )
                  }
                  className="w-full bg-bbc-black text-white font-bold uppercase tracking-widest text-xs py-3 hover:bg-bbc-accent hover:text-black transition-colors"
                >
                  Buy Now
                </MagneticButton>
              </div>
            </article>
          ))}
        </div>
      </RevealSection>
    </section>
  );
};

export default ShopSection;
