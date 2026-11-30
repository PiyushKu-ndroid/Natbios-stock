import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { SeoHead } from '../components/common/SeoHead';
import { LazyImage } from '../components/common/LazyImage';
import { LandingFooter } from '../components/landing/LandingFooter';
import { LandingHeader } from '../components/landing/LandingHeader';
import { HABITATS, WILDLIFE_CARDS } from '../data/landingData';

interface ExploreEntry {
  kind: 'Habitat' | 'Wildlife';
  eyebrow: string;
  title: string;
  description: string;
  extendedNotes: string[];
  imageUrl: string;
  fallbackSrc: string;
  galleryQuery: string;
}

const EXPLORE_EXTRAS: Record<string, { notes: string[]; galleryQuery: string }> = {
  'terai-jungle': {
    notes: [
      'Stretching along the Indo-Nepal border in West Champaran, Valmiki Tiger Reserve forms the easternmost limit of the Terai-Duar savanna and grasslands.',
      'Its dense sal forests, riverine grasslands, and swamps sustain Bengal tigers, Indian leopards, sloth bears, gaurs, and over 250 bird species.',
    ],
    galleryQuery: 'forest',
  },
  'blue-arteries': {
    notes: [
      'The Ganga, Gandak, and Kosi river systems shape Bihar’s floodplains every monsoon, creating dynamic sandbars, oxbow lakes, and wetlands.',
      'These rivers host the endangered Gangetic river dolphin, critically endangered gharials, smooth-coated otters, and migratory waterbirds.',
    ],
    galleryQuery: 'river',
  },
  'kaimur-plateau': {
    notes: [
      'Rising across southwestern Bihar, the Kaimur highlands feature sandstone escarpments, seasonal waterfalls, and dry deciduous forests.',
      'Its caves and cliffs shelter leopards, striped hyenas, four-horned antelopes, and ancient rock art.',
    ],
    galleryQuery: 'mountain',
  },
  'gangetic-dolphin': {
    notes: [
      'India’s National Aquatic Animal (Platanista gangetica) is virtually blind and navigates the silt-rich waters of the Ganga and Gandak purely through echolocation.',
      'The Vikramshila Gangetic Dolphin Sanctuary in Bhagalpur remains one of the most critical conservation stretches for the species.',
    ],
    galleryQuery: 'dolphin',
  },
  'sparrowhawk-shikra': {
    notes: [
      'Recorded in Bihar’s Rajgir hills in December 2025, the Eurasian Sparrowhawk highlights Eastern India’s emerging importance along international migratory flyways.',
      'Agile woodland raptors like the Shikra and Sparrowhawk play a vital role in regulating forest bird and small-vertebrate populations.',
    ],
    galleryQuery: 'bird',
  },
  'gharials-gandak': {
    notes: [
      'The Gandak River holds one of the largest wild breeding populations of Gavialis gangeticus, recognizable by their slender fish-catching snouts.',
      'Clean sandbanks and undisturbed river flows are essential for annual nesting.',
    ],
    galleryQuery: 'crocodile',
  },
  'canopy-spiders': {
    notes: [
      'From Giant Wood Spiders to nocturnal moths and fireflies, invertebrates drive pollination, nutrient cycling, and forest food webs across the Kaimur and Bhimbandh highlands.',
    ],
    galleryQuery: 'spider',
  },
  'wetland-snails': {
    notes: [
      'At Kanwar Lake and floodplain wetlands, freshwater molluscs filter water naturally and sustain thousands of winter migratory waterfowl.',
    ],
    galleryQuery: 'nature',
  },
};

function findExploreEntry(slug: string): ExploreEntry | null {
  const habitat = HABITATS.find((h) => h.id === slug);
  if (habitat) {
    const extra = EXPLORE_EXTRAS[habitat.id];
    return {
      kind: 'Habitat',
      eyebrow: 'Habitats of the East',
      title: habitat.title,
      description: habitat.description,
      extendedNotes: extra?.notes ?? [habitat.description],
      imageUrl: habitat.imageUrl,
      fallbackSrc: habitat.fallbackSrc,
      galleryQuery: extra?.galleryQuery ?? 'nature',
    };
  }

  const wildlife = WILDLIFE_CARDS.find((w) => w.id === slug);
  if (wildlife) {
    const extra = EXPLORE_EXTRAS[wildlife.id];
    return {
      kind: 'Wildlife',
      eyebrow: `Wildlife / ${wildlife.category}`,
      title: wildlife.title,
      description: wildlife.description,
      extendedNotes: extra?.notes ?? [wildlife.description],
      imageUrl: wildlife.imageUrl,
      fallbackSrc: wildlife.fallbackSrc,
      galleryQuery: extra?.galleryQuery ?? 'wildlife',
    };
  }

  return null;
}

export const ExploreDetailPage: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const entry = findExploreEntry(slug);

  return (
    <>
      <SeoHead
        title={entry ? `${entry.title} | NATBIOS Productions` : 'Explore | NATBIOS Productions'}
        description={
          entry?.description ||
          'Explore habitats and wildlife of Eastern India documented by NATBIOS Productions.'
        }
        path={`/explore/${slug}`}
        image={entry?.imageUrl || '/asset/hero/himalayas.JPG'}
      />
      <LandingHeader />

      <main className="min-h-screen bg-white text-bbc-black">
        {!entry ? (
          <section className="max-w-3xl mx-auto px-4 lg:px-8 py-24 text-center">
            <h1 className="font-serif text-4xl font-bold mb-4">Entry Not Found</h1>
            <p className="text-sm text-bbc-muted mb-8">
              The habitat or species page you requested could not be found.
            </p>
            <Link
              to="/"
              className="rounded-[6px] inline-block bg-bbc-black text-white font-bold uppercase tracking-widest text-xs px-7 py-3.5 hover:bg-bbc-accent hover:text-black transition-colors"
            >
              Back to Home
            </Link>
          </section>
        ) : (
          <article className="max-w-5xl mx-auto px-4 lg:px-8 py-12 md:py-16">
            <div className="mb-8 flex items-center justify-between gap-4">
              <Link
                to={entry.kind === 'Habitat' ? '/#nature' : '/#animals'}
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-bbc-black hover:text-bbc-tag transition-colors"
              >
                <span aria-hidden="true">&larr;</span>
                <span>Back to {entry.kind === 'Habitat' ? 'Habitats' : 'Wildlife'}</span>
              </Link>
              <Link
                to={`/gallery?q=${encodeURIComponent(entry.galleryQuery)}`}
                className="rounded-[6px] bg-bbc-accent text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-widest text-[11px] px-4 py-2 transition-colors"
              >
                View Stock Footage &rarr;
              </Link>
            </div>

            <header className="mb-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-bbc-tag mb-2">
                {entry.eyebrow}
              </p>
              <h1 className="font-serif text-4xl md:text-5xl font-bold leading-tight mb-4">
                {entry.title}
              </h1>
              <p className="text-base md:text-lg text-bbc-muted leading-relaxed">
                {entry.description}
              </p>
            </header>

            <div className="mb-10 border border-bbc-border overflow-hidden">
              <LazyImage
                src={entry.imageUrl}
                fallbackSrc={entry.fallbackSrc}
                alt={entry.title}
                eager
                aspectRatio="16/9"
                className="w-full aspect-video"
              />
            </div>

            <div className="space-y-5 text-base md:text-lg text-bbc-darkGray leading-relaxed mb-12">
              {entry.extendedNotes.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="border border-bbc-border bg-bbc-lightGray p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-bbc-tag mb-1">
                  NATBIOS Stock &amp; Expeditions
                </p>
                <h2 className="font-serif text-2xl font-bold">
                  License 4K Footage or Join a Field Expedition
                </h2>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  to={`/gallery?q=${encodeURIComponent(entry.galleryQuery)}`}
                  className="rounded-[6px] bg-bbc-black text-white hover:bg-bbc-accent hover:text-black font-bold uppercase tracking-widest text-xs px-5 py-3 transition-colors"
                >
                  Browse Stock
                </Link>
                <Link
                  to="/#expeditions"
                  className="rounded-[6px] border border-bbc-black text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-widest text-xs px-5 py-3 transition-colors"
                >
                  Expeditions
                </Link>
              </div>
            </div>
          </article>
        )}
      </main>

      <LandingFooter />
    </>
  );
};

export default ExploreDetailPage;
