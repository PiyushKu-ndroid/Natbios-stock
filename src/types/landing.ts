export interface NavDropdownItem {
  label: string;
  href: string;
}

export interface NavItem {
  label: string;
  href: string;
  dropdown?: NavDropdownItem[];
}

export interface HeroSlide {
  id: string;
  src: string;
  fallbackSrc: string;
  alt: string;
}

export interface FilmShowcase {
  id: string;
  title: string;
  eyebrow: string;
  youtubeId: string;
  url: string;
  thumbnailUrl: string;
  fallbackSrc: string;
  hasOverlayIcon?: boolean;
}

export interface HabitatItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  fallbackSrc: string;
  alt: string;
}

export interface FeaturedPhenomenon {
  eyebrow: string;
  title: string;
  description: string;
  imageUrl: string;
  fallbackSrc: string;
  alt: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface WildlifeSpeciesCard {
  id: string;
  category: string;
  title: string;
  description: string;
  imageUrl: string;
  fallbackSrc: string;
  href: string;
}

export interface TaxonomySpecies {
  commonName: string;
  scientificName: string;
}

export interface TaxonomySubgroup {
  title: string;
  species: TaxonomySpecies[];
}

export interface TaxonomyClassGroup {
  id: string;
  romanNumeral: string;
  title: string;
  subgroups: TaxonomySubgroup[];
}

export interface ExpeditionItem {
  id: string;
  title: string;
  location: string;
  description: string;
  priceLabel: string;
  badge?: string;
  isBookingHighlight?: boolean;
  imageUrl: string;
  fallbackSrc: string;
  href: string;
}

export interface MasterPlanStep {
  stepNumber: number;
  title: string;
  description: string;
  iconClass: string;
  isAccent?: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  imageUrl: string;
  fallbackSrc: string;
}

export interface CreatorSpotlight {
  eyebrow: string;
  title: string;
  description: string;
  imageUrl: string;
  fallbackSrc: string;
  youtubeUrl: string;
  instagramUrl: string;
}

export interface B2BServiceItem {
  id: string;
  title: string;
  description: string;
  iconClass: string;
}

export interface PodcastLink {
  label: string;
  iconClass: string;
  href: string;
}

export interface PodcastInfo {
  eyebrow: string;
  title: string;
  description: string;
  imageUrl: string;
  fallbackSrc: string;
  links: PodcastLink[];
}

export interface StoreProduct {
  id: string;
  category: string;
  title: string;
  priceFormatted: string;
  priceInr: number;
  imageUrl: string;
  fallbackSrc: string;
}

export interface FooterLink {
  label: string;
  href: string;
  iconClass?: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}
