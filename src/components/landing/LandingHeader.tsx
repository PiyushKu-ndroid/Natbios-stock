import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { NAV_ITEMS } from '../../data/landingData';
import { useGalleryStore } from '../../stores/useGalleryStore';
import { MobileMenu } from './MobileMenu';

export const LandingHeader: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isTransparent = isHome && !isScrolled && !mobileMenuOpen && !searchOpen;

  const handleAnchorNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith('#')) return;
    e.preventDefault();
    setOpenDropdown(null);

    if (href === '#articles' && !isHome) {
      navigate('/articles');
      return;
    }

    const targetId = href.slice(1);
    if (isHome) {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: targetId.startsWith('wildlife-') ? 'center' : 'start' });
      }
    } else {
      navigate(`/${href}`);
    }
  };

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isHome) {
      e.preventDefault();
      const el = document.getElementById('home');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    useGalleryStore.setState({ searchQuery: trimmed, activeTag: null });
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (trimmed) {
      navigate(`/gallery?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/gallery');
    }
  };

  return (
    <nav
      id="navbar"
      aria-label="Primary Navigation"
      className={`${isHome ? 'fixed top-0 left-0 right-0' : 'sticky top-0'} z-[100] font-sans transition-all duration-300 ${
        isTransparent
          ? 'bg-gradient-to-b from-black/75 via-black/35 to-transparent border-b border-transparent text-white'
          : 'bg-white/95 backdrop-blur-md border-b border-bbc-border text-bbc-black'
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 h-16 md:h-20 flex items-center justify-between">
        <Link
          to="/"
          onClick={handleLogoClick}
          aria-label="Go to Home"
          className="inline-flex items-center hover:opacity-90 transition-opacity shrink-0"
        >
          <span
            role="img"
            aria-label="NATBIOS"
            className={`block h-8 md:h-10 w-32 md:w-40 transition-colors duration-300 ${
              isTransparent ? 'bg-white' : 'bg-[#3d8350]'
            }`}
            style={{
              WebkitMaskImage: "url('/asset/natbioslogog.png')",
              maskImage: "url('/asset/natbioslogog.png')",
              WebkitMaskSize: 'contain',
              maskSize: 'contain',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskPosition: 'left center',
              maskPosition: 'left center',
            }}
          />
        </Link>

        <div
          className={`hidden lg:flex items-center space-x-6 xl:space-x-8 text-[12px] xl:text-[13px] font-bold uppercase tracking-wider h-full ${
            isTransparent ? 'text-white/90' : 'text-bbc-darkGray'
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const hasDropdown = Boolean(item.dropdown && item.dropdown.length > 0);
            const isOpen = openDropdown === item.label;

            if (!hasDropdown) {
              return (
                <a
                  key={item.label}
                  href={isHome ? item.href : `/${item.href}`}
                  onClick={(e) => handleAnchorNav(e, item.href)}
                  className={`h-full flex items-center border-b-2 border-transparent transition-colors ${
                    isTransparent
                      ? 'hover:border-bbc-accent hover:text-bbc-accent'
                      : 'hover:border-black hover:text-black'
                  }`}
                >
                  {item.label}
                </a>
              );
            }

            const isRightAligned = item.label === 'More';

            return (
              <div
                key={item.label}
                className="relative h-full flex items-center group"
                onMouseEnter={() => setOpenDropdown(item.label)}
                onMouseLeave={() => setOpenDropdown(null)}
                onFocus={() => setOpenDropdown(item.label)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setOpenDropdown(null);
                  }
                }}
              >
                <a
                  href={isHome ? item.href : `/${item.href}`}
                  onClick={(e) => handleAnchorNav(e, item.href)}
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  className={`h-full flex items-center border-b-2 border-transparent transition-colors ${
                    isTransparent
                      ? 'group-hover:border-bbc-accent hover:text-bbc-accent'
                      : 'group-hover:border-black hover:text-black'
                  }`}
                >
                  <span>{item.label}</span>
                  <i
                    className="fas fa-chevron-down text-[10px] ml-1.5 opacity-50"
                    aria-hidden="true"
                  />
                </a>

                <div
                  className={`absolute top-full ${
                    isRightAligned ? 'right-0 min-w-[200px]' : 'left-0 min-w-[240px]'
                  } bg-white border border-bbc-border p-2 shadow-lg rounded-none transition-all duration-200 z-[110] ${
                    isOpen
                      ? 'opacity-100 visible translate-y-0 pointer-events-auto'
                      : 'opacity-0 invisible -translate-y-1 pointer-events-none group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:pointer-events-auto'
                  }`}
                >
                  {item.dropdown?.map((sub) => (
                    <a
                      key={sub.label}
                      href={isHome ? sub.href : `/${sub.href}`}
                      onClick={(e) => handleAnchorNav(e, sub.href)}
                      className="block px-4 py-2.5 text-[12px] font-bold uppercase tracking-wider text-bbc-darkGray hover:bg-bbc-lightGray hover:text-black transition-colors rounded-none"
                    >
                      {sub.label}
                    </a>
                  ))}
                </div>
              </div>
            );
          })}

          <button
            type="button"
            aria-label="Search"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((prev) => !prev)}
            className={`p-2 transition-colors rounded-none ${
              isTransparent ? 'text-white hover:text-bbc-accent' : 'text-bbc-darkGray hover:text-black'
            }`}
          >
            <i className={`fas ${searchOpen ? 'fa-times' : 'fa-search'}`} aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-4 lg:hidden">
          <button
            type="button"
            aria-label="Search"
            aria-expanded={searchOpen}
            onClick={() => {
              setMobileMenuOpen(false);
              setSearchOpen((prev) => !prev);
            }}
            className={`p-2 transition-colors rounded-none ${
              isTransparent ? 'text-white hover:text-bbc-accent' : 'text-bbc-darkGray hover:text-black'
            }`}
          >
            <i className={`fas ${searchOpen ? 'fa-times' : 'fa-search'}`} aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => {
              setSearchOpen(false);
              setMobileMenuOpen((prev) => !prev);
            }}
            className={`p-2 transition-colors rounded-none ${
              isTransparent ? 'text-white hover:text-bbc-accent' : 'text-bbc-darkGray hover:text-black'
            }`}
          >
            <i
              className={`fas ${mobileMenuOpen ? 'fa-times' : 'fa-bars'} text-lg`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="bg-white border-t border-bbc-border">
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-[1400px] mx-auto px-4 lg:px-8 py-3 flex items-stretch gap-0"
          >
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search wildlife, landscapes, 4K video..."
              aria-label="Search stock archive"
              autoFocus
              className="flex-1 min-w-0 px-4 py-2.5 bg-white border border-bbc-border text-sm text-bbc-black placeholder:text-bbc-muted focus:outline-none focus:border-bbc-accent rounded-none"
            />
            <button
              type="submit"
              className="px-6 py-2.5 bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-bbc-accent hover:text-black transition-colors rounded-none shrink-0"
            >
              Search
            </button>
          </form>
        </div>
      )}

      <MobileMenu isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </nav>
  );
};

export default LandingHeader;
