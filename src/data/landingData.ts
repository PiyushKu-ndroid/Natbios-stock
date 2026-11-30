import type {
  B2BServiceItem,
  CreatorSpotlight,
  ExpeditionItem,
  FeaturedPhenomenon,
  FilmShowcase,
  FooterColumn,
  HabitatItem,
  HeroSlide,
  MasterPlanStep,
  NavItem,
  PodcastInfo,
  StoreProduct,
  TaxonomyClassGroup,
  TeamMember,
  WildlifeSpeciesCard,
} from '../types/landing';

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Animals',
    href: '#animals',
    dropdown: [
      { label: 'Species Database', href: '#species-index' },
      { label: 'Mammals', href: '#wildlife-mammals' },
      { label: 'Birds', href: '#wildlife-birds' },
      { label: 'Amphibians & Reptiles', href: '#wildlife-amphibians-reptiles' },
    ],
  },
  { label: 'Nature', href: '#nature' },
  { label: 'Master Plan', href: '#masterplan' },
  { label: 'Expeditions', href: '#expeditions' },
  { label: 'Field Notes', href: '#articles' },
  {
    label: 'More',
    href: '#b2b',
    dropdown: [
      { label: 'Films & Showreels', href: '#films' },
      { label: 'Sustainability', href: '#restoration' },
      { label: 'Our Team', href: '#team' },
      { label: 'The Store', href: '#shop' },
      { label: 'Careers', href: '#careers' },
      { label: 'Stock Archive', href: '#archive' },
    ],
  },
];

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'hero-himalayas',
    src: '/asset/hero/himalayas.JPG',
    fallbackSrc: '/asset/foggyforest.JPG',
    alt: 'Himalayas mountain range documented by NATBIOS Productions',
  },
  {
    id: 'hero-mountain-fire',
    src: '/asset/hero/mountain_fire.jpg',
    fallbackSrc: '/asset/hero/himalayas.JPG',
    alt: 'Mountain landscape glowing at dusk',
  },
  {
    id: 'hero-couplebird',
    src: '/asset/hero/couplebird2.JPG',
    fallbackSrc: '/asset/couplebird_heart.JPG',
    alt: 'Pair of wild birds perched in Eastern India',
  },
  {
    id: 'hero-moon',
    src: '/asset/hero/moon.JPG',
    fallbackSrc: '/asset/hero/himalayas.JPG',
    alt: 'Moonrise over wilderness horizon',
  },
  {
    id: 'hero-bird3',
    src: '/asset/hero/bird3.jpg',
    fallbackSrc: '/asset/Black%20Kite.jpg',
    alt: 'Wild bird in natural habitat across Eastern India',
  },
];

export const FILM_SHOWCASES: FilmShowcase[] = [
  {
    id: 'film-unseen-india',
    title: 'The Unseen India',
    eyebrow: 'Watch on YouTube',
    youtubeId: '1vkpFnvKKvc',
    url: 'https://youtu.be/1vkpFnvKKvc?si=8UCtA-9TC9bu17I3',
    thumbnailUrl: 'https://i.ytimg.com/vi/1vkpFnvKKvc/hqdefault.jpg',
    fallbackSrc: '/asset/foggyforest.JPG',
    hasOverlayIcon: true,
  },
  {
    id: 'film-urban-chaos',
    title: "Urban Chaos vs. Nature's Peace",
    eyebrow: 'Watch on YouTube',
    youtubeId: 'pWbGg5kAuhs',
    url: 'https://youtu.be/pWbGg5kAuhs',
    thumbnailUrl: 'https://i.ytimg.com/vi/pWbGg5kAuhs/hqdefault.jpg',
    fallbackSrc: '/asset/hero/mountain_fire.jpg',
    hasOverlayIcon: true,
  },
  {
    id: 'film-glowing-forests',
    title: 'The Glowing Forests of Bihar',
    eyebrow: 'Watch on YouTube',
    youtubeId: 't8Fiq33Ek0o',
    url: 'https://www.youtube.com/watch?v=t8Fiq33Ek0o',
    thumbnailUrl: 'https://i.ytimg.com/vi/t8Fiq33Ek0o/hqdefault.jpg',
    fallbackSrc: '/asset/fireflies3.jpg',
    hasOverlayIcon: true,
  },
  {
    id: 'film-dhauladhar',
    title: 'Shadows of Dhauladhar',
    eyebrow: 'Watch on YouTube',
    youtubeId: 'Y37mz7r3LNI',
    url: 'https://www.youtube.com/watch?v=Y37mz7r3LNI',
    thumbnailUrl: 'https://i.ytimg.com/vi/Y37mz7r3LNI/hqdefault.jpg',
    fallbackSrc: '/asset/hero/himalayas.JPG',
    hasOverlayIcon: true,
  },
];

export const HABITATS: HabitatItem[] = [
  {
    id: 'terai-jungle',
    title: 'The Terai Jungle',
    description:
      'The dense sal forests and swamps of Valmiki are a critical tiger corridor connecting India and Nepal.',
    imageUrl:
      'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=800&auto=format&fit=crop',
    fallbackSrc: '/asset/foggyforest.JPG',
    alt: 'The Terai Jungle canopy in Valmiki corridor',
  },
  {
    id: 'blue-arteries',
    title: 'The Blue Arteries',
    description:
      "Bihar's river systems are living entities, creating and destroying habitats with every flood cycle.",
    imageUrl: '/asset/croco2.JPG',
    fallbackSrc: '/asset/dolphin.JPG',
    alt: 'Gharial habitat along the rivers of Bihar',
  },
  {
    id: 'kaimur-plateau',
    title: 'The Kaimur Plateau',
    description:
      'The rugged, rocky southern frontier with its unique deciduous scrub and leopard-guarded escarpments.',
    imageUrl:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800&auto=format&fit=crop',
    fallbackSrc: '/asset/hero/mountain_fire.jpg',
    alt: 'Rocky escarpments of the Kaimur Plateau',
  },
];

export const FEATURED_PHENOMENON: FeaturedPhenomenon = {
  eyebrow: 'Seasonal Pulse',
  title: 'The Monsoon Transformation',
  description:
    "Watch how Bihar's landscape turns from dusty gold to vibrant emerald in just 48 hours. Our time-lapse archive documents the massive arrival of life.",
  imageUrl: '/asset/foggyforest.JPG',
  fallbackSrc: '/asset/hero/himalayas.JPG',
  alt: 'Misty monsoon forest landscape in Bihar',
  ctaLabel: 'View Time-Lapse Archive',
  ctaHref: '#archive',
};

export const WILDLIFE_CARDS: WildlifeSpeciesCard[] = [
  {
    id: 'gangetic-dolphin',
    category: 'Mammals',
    title: 'The Gangetic River Dolphin',
    description:
      "India's National Aquatic Animal thrives in the Vikramshila sanctuary. We document their complex sonar communication and river habitats.",
    imageUrl: '/asset/dolphin.JPG',
    fallbackSrc: '/asset/croco2.JPG',
    href: '#species-index',
  },
  {
    id: 'sparrowhawk-shikra',
    category: 'Birds',
    title: 'The Sparrowhawk (Shikra)',
    description:
      "The Eurasian Sparrowhawk (Accipiter nisus), a small raptor, was recorded for the first time in Bihar's Rajgir hills in December 2025, marking the location as a new stopover on an international migratory flyway.",
    imageUrl: '/asset/Black%20Kite.jpg',
    fallbackSrc: '/asset/hero/bird3.jpg',
    href: '#species-index',
  },
  {
    id: 'gharials-gandak',
    category: 'Amphibians & Reptiles',
    title: 'Gharials of the Gandak River',
    description:
      'With distinctive snouts, these critically endangered crocodilians rely on the clean waters of the Gandak.',
    imageUrl: '/asset/croco2.JPG',
    fallbackSrc: '/asset/dolphin.JPG',
    href: '#species-index',
  },
  {
    id: 'canopy-spiders',
    category: 'Insects & Arachnids',
    title: 'Masters of the Canopy',
    description:
      'From Giant Wood Spiders to brilliant Atlas Moths, discover the microscopic architects of the Kaimur Highlands.',
    imageUrl: '/asset/spider.JPG',
    fallbackSrc: '/asset/spidernet.JPG',
    href: '#species-index',
  },
  {
    id: 'wetland-snails',
    category: 'Molluscs',
    title: 'Architects of the Wetlands',
    description:
      'Freshwater snails act as biological filters and a foundational food source for the massive bird migrations at Kanwar Lake.',
    imageUrl: '/asset/snail.jpg',
    fallbackSrc: '/asset/spidernet.JPG',
    href: '#species-index',
  },
];

export const SPECIES_INDEX: TaxonomyClassGroup[] = [
  {
    id: 'mammals',
    romanNumeral: 'I.',
    title: 'I. Mammals (Class: Mammalia)',
    subgroups: [
      {
        title: 'Big Cats & Carnivores',
        species: [
          { commonName: 'Royal Bengal Tiger', scientificName: 'Panthera tigris tigris' },
          { commonName: 'Indian Leopard', scientificName: 'Panthera pardus fusca' },
          { commonName: 'Jungle Cat', scientificName: 'Felis chaus' },
          { commonName: 'Fishing Cat', scientificName: 'Prionailurus viverrinus' },
          { commonName: 'Sloth Bear', scientificName: 'Melursus ursinus' },
        ],
      },
      {
        title: 'Ungulates & Primates',
        species: [
          { commonName: 'Gaur (Indian Bison)', scientificName: 'Bos gaurus' },
          { commonName: 'Nilgai (Blue Bull)', scientificName: 'Boselaphus tragocamelus' },
          { commonName: 'Sambar Deer', scientificName: 'Rusa unicolor' },
          { commonName: 'Chital (Spotted Deer)', scientificName: 'Axis axis' },
          { commonName: 'Northern Plains Gray Langur', scientificName: 'Semnopithecus entellus' },
        ],
      },
      {
        title: 'Small Mammals',
        species: [
          { commonName: 'Indian Porcupine', scientificName: 'Hystrix indica' },
          { commonName: 'Indian Giant Flying Squirrel', scientificName: 'Petaurista philippensis' },
          { commonName: 'Indian Pangolin', scientificName: 'Manis crassicaudata' },
        ],
      },
    ],
  },
  {
    id: 'reptiles',
    romanNumeral: 'II.',
    title: 'II. Reptiles (Class: Reptilia)',
    subgroups: [
      {
        title: 'Crocodilians & Turtles',
        species: [
          { commonName: 'Gharial', scientificName: 'Gavialis gangeticus' },
          { commonName: 'Mugger Crocodile', scientificName: 'Crocodylus palustris' },
          { commonName: 'Indian Softshell Turtle', scientificName: 'Nilssonia gangetica' },
        ],
      },
      {
        title: 'Snakes & Lizards',
        species: [
          { commonName: 'King Cobra', scientificName: 'Ophiophagus hannah' },
          { commonName: "Russell's Viper", scientificName: 'Daboia russelii' },
          { commonName: 'Bengal Monitor', scientificName: 'Varanus bengalensis' },
        ],
      },
    ],
  },
  {
    id: 'aquatic',
    romanNumeral: 'III.',
    title: 'III. Aquatic Fauna',
    subgroups: [
      {
        title: 'Mammals & Carps',
        species: [
          { commonName: 'Ganges River Dolphin', scientificName: 'Platanista gangetica' },
          { commonName: 'Golden Mahseer', scientificName: 'Tor putitora' },
        ],
      },
      {
        title: 'Catfishes & Invertebrates',
        species: [
          { commonName: 'Goonch (Giant Devil Catfish)', scientificName: 'Bagarius bagarius' },
          { commonName: 'Giant River Prawn', scientificName: 'Macrobrachium rosenbergii' },
        ],
      },
    ],
  },
];

export const EXPEDITIONS: ExpeditionItem[] = [
  {
    id: 'firefly-night-trails',
    title: 'The Firefly Night Trails',
    location: 'Bhimbandh Forest',
    description: 'Witness millions of fireflies synchronizing their light.',
    priceLabel: 'BOOKING FOR JUNE 2026',
    badge: 'Flagship',
    isBookingHighlight: true,
    imageUrl: '/asset/fireflies3.jpg',
    fallbackSrc: '/asset/foggyforest.JPG',
    href: '#contact',
  },
  {
    id: 'dolphin-odyssey',
    title: 'The Dolphin Odyssey',
    location: 'Vikramshila',
    description: 'Navigate the Ganges with aquatic researchers.',
    priceLabel: 'From ₹12,000',
    imageUrl: '/asset/dolphin.JPG',
    fallbackSrc: '/asset/croco2.JPG',
    href: '#contact',
  },
  {
    id: 'valmiki-tiger-scouting',
    title: 'Valmiki Tiger Scouting',
    location: 'Valmiki Reserve',
    description: "A masterclass in tracking in Bihar's only Tiger Reserve.",
    priceLabel: 'From ₹18,500',
    imageUrl: '/asset/foggyforest.JPG',
    fallbackSrc: '/asset/hero/mountain_fire.jpg',
    href: '#contact',
  },
  {
    id: 'ganga-heritage-tour',
    title: 'Ganga Heritage Tour',
    location: 'River Ganges',
    description: 'Documenting traditional river communities.',
    priceLabel: 'From ₹10,500',
    imageUrl: '/asset/couplebird_heart.JPG',
    fallbackSrc: '/asset/dolphin.JPG',
    href: '#contact',
  },
];

export const MASTER_PLAN_STEPS: MasterPlanStep[] = [
  {
    stepNumber: 1,
    title: '1. Create & Broadcast',
    description:
      'Produce a passion project with NATBIOS. We broadcast your documentary, generating awareness and revenue.',
    iconClass: 'fas fa-video',
    isAccent: false,
  },
  {
    stepNumber: 2,
    title: '2. Acquire & Restore',
    description:
      'Profits fund the NATBIOS Earth Fund. We purchase degraded land and use rapid-growth ecology to rewild it.',
    iconClass: 'fas fa-seedling',
    isAccent: true,
  },
  {
    stepNumber: 3,
    title: '3. Live in the Balance',
    description:
      'On the edges of restored forests, we build zero-emission Eco-Villages to fund the next cycle.',
    iconClass: 'fas fa-home',
    isAccent: false,
  },
];

export const WAITLIST_MEDIA = {
  imageUrl:
    'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=800&auto=format&fit=crop',
  fallbackSrc: '/asset/foggyforest.JPG',
  alt: 'Restored native forest canopy for NATBIOS Eco-Village',
};

export const RESTORATION_MEDIA = {
  imageUrl:
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800&auto=format&fit=crop',
  fallbackSrc: '/asset/hero/himalayas.JPG',
  alt: 'Protected mountain and watershed landscape',
  goalPercent: 42,
};

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'team-rahul',
    name: 'Rahul',
    role: 'Wildlife Photographer, Filmmaker & Mentor',
    imageUrl: '/asset/rahul.png',
    fallbackSrc: '/asset/hero/himalayas.JPG',
  },
  {
    id: 'team-mj',
    name: 'Mritunjay (MJ)',
    role: 'Natural History Cameraman, Visual Storyteller',
    imageUrl: '/asset/mj.png',
    fallbackSrc: '/asset/hero/couplebird2.JPG',
  },
  {
    id: 'team-suraj',
    name: 'Suraj',
    role: 'Adventure Photographer & Expedition Lead',
    imageUrl: '/asset/suraj.png',
    fallbackSrc: '/asset/hero/mountain_fire.jpg',
  },
];

export const CREATOR_SPOTLIGHT: CreatorSpotlight = {
  eyebrow: 'Creator Spotlight',
  title: 'MJ Wildlife India',
  description:
    "Explore Mritunjay's personal wildlife storytelling, behind-the-scenes field notes, and raw nature moments straight from the wild.",
  imageUrl:
    'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=800&auto=format&fit=crop',
  fallbackSrc: '/asset/hero/couplebird2.JPG',
  youtubeUrl: 'https://youtube.com/@mjwildlifeindia',
  instagramUrl: 'https://instagram.com/mjwildlifeindia',
};

export const B2B_SERVICES: B2BServiceItem[] = [
  {
    id: 'csr-video',
    title: 'CSR Video Production',
    description:
      'End-to-end video documentation for stakeholders, multi-camera live broadcasting, and impact reporting.',
    iconClass: 'fas fa-video',
  },
  {
    id: 'web-platform',
    title: 'Web & Platform Dev',
    description:
      'Website design for eco-businesses and custom online course platform development for educational institutions.',
    iconClass: 'fas fa-laptop-code',
  },
  {
    id: 'social-strategy',
    title: 'Social Media Strategy',
    description:
      'Applying our documentary marketing strategies to manage your environmental or cultural messaging.',
    iconClass: 'fas fa-bullhorn',
  },
];

export const PODCAST_INFO: PodcastInfo = {
  eyebrow: 'Audio',
  title: 'Natbios Field Recordings',
  description:
    'Intimate stories, ambient soundscapes, and surprising truths straight from the heart of the wild.',
  imageUrl:
    'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?q=80&w=800&auto=format&fit=crop',
  fallbackSrc: '/asset/hero/moon.JPG',
  links: [
    { label: 'Spotify', iconClass: 'fab fa-spotify', href: '#podcast' },
    { label: 'Apple Podcasts', iconClass: 'fab fa-apple', href: '#podcast' },
    { label: 'Podcast', iconClass: 'fas fa-podcast', href: '#podcast' },
  ],
};

export const ARCHIVE_CTA_BG = {
  imageUrl: '/asset/foggyforest.JPG',
  fallbackSrc: '/asset/hero/himalayas.JPG',
  alt: 'Misty forest landscape backdrop for NATBIOS Stock Archive',
};

export const STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'wild-bihar-book',
    category: 'Books',
    title: '"Wild Bihar" Book',
    priceFormatted: '₹2,499',
    priceInr: 2499,
    imageUrl:
      'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=600&auto=format&fit=crop',
    fallbackSrc: '/asset/hero/bird3.jpg',
  },
  {
    id: 'nature-journal',
    category: 'Ethical Goods',
    title: 'Nature Journal',
    priceFormatted: '₹1,200',
    priceInr: 1200,
    imageUrl: '/asset/spidernet.JPG',
    fallbackSrc: '/asset/snail.jpg',
  },
  {
    id: 'tiger-portrait-a2',
    category: 'Fine Art Prints',
    title: 'Tiger Portrait (A2)',
    priceFormatted: '₹4,500',
    priceInr: 4500,
    imageUrl: '/asset/hero/mountain_fire.jpg',
    fallbackSrc: '/asset/hero/himalayas.JPG',
  },
  {
    id: 'explorer-tshirt',
    category: 'Premium Merch',
    title: 'Explorer T-Shirt',
    priceFormatted: '₹999',
    priceInr: 999,
    imageUrl:
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=600&auto=format&fit=crop',
    fallbackSrc: '/asset/spider.JPG',
  },
];

export const CAREERS_MEDIA = {
  imageUrl:
    'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=800&auto=format&fit=crop',
  fallbackSrc: '/asset/hero/bird3.jpg',
  alt: 'Field researchers and natural history filmmakers in forest',
};

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Discover',
    links: [
      { label: 'Films & Showreels', href: '#films' },
      { label: 'Species Database', href: '#species-index' },
      { label: 'Nature Habitats', href: '#nature' },
      { label: 'Expeditions & Tours', href: '#expeditions' },
    ],
  },
  {
    title: 'Information',
    links: [
      { label: 'The Master Plan', href: '#masterplan' },
      { label: 'Our Team', href: '#team' },
      { label: 'Commercial B2B Services', href: '#b2b' },
      { label: 'Investor Relations', href: '#contact' },
    ],
  },
  {
    title: 'Follow Natbios',
    links: [
      { label: 'Instagram', href: 'https://instagram.com/mjwildlifeindia', iconClass: 'fab fa-instagram' },
      { label: 'X / Twitter', href: 'https://x.com', iconClass: 'fab fa-x-twitter' },
      { label: 'YouTube', href: 'https://www.youtube.com/@Natbiosindia', iconClass: 'fab fa-youtube' },
      { label: 'LinkedIn', href: 'https://linkedin.com', iconClass: 'fab fa-linkedin-in' },
    ],
  },
];
