import React from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/useAuthStore';

export interface GalleryHeaderProps {
  sectionLabel?: string;
}

export const GalleryHeader: React.FC<GalleryHeaderProps> = ({
  sectionLabel = 'Stock Archive',
}) => {
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);
  const signOut = useAuthStore((s) => s.signOut);

  const effectiveRole = profile?.role ?? user?.user_metadata?.role;
  const isPhotographer = effectiveRole === 'photographer';

  return (
    <nav
      aria-label="Gallery navigation"
      className="sticky top-0 z-[100] h-16 md:h-20 bg-white/95 backdrop-blur-md border-b border-bbc-border rounded-none"
    >
      <div className="max-w-[1400px] mx-auto h-full px-3 sm:px-8 flex items-center justify-between gap-2">
        <div className="flex items-center min-w-0">
          <Link
            to="/"
            aria-label="NATBIOS Home"
            className="inline-flex items-center hover:opacity-90 transition-opacity shrink-0"
          >
            <span
              role="img"
              aria-label="NATBIOS"
              className="block h-8 md:h-10 w-32 md:w-40 bg-[#3d8350]"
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
          <span className="hidden md:inline-block border-l border-bbc-border ml-4 pl-4 text-[11px] font-bold tracking-[0.14em] uppercase text-bbc-black whitespace-nowrap">
            {sectionLabel}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <Link
            to="/"
            className="hidden md:inline-flex items-center text-[11px] font-bold tracking-[0.1em] uppercase text-bbc-black hover:text-bbc-muted px-2 py-2 whitespace-nowrap transition-colors"
          >
            Back to Home
          </Link>

          {!user ? (
            <>
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="rounded-none border border-bbc-border bg-white text-bbc-black hover:border-bbc-black px-2.5 sm:px-4 py-1.5 sm:py-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] whitespace-nowrap transition-colors"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="rounded-none bg-bbc-accent text-bbc-black hover:bg-bbc-black hover:text-white px-2.5 sm:px-4 py-1.5 sm:py-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] whitespace-nowrap transition-colors"
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              {user.email && (
                <span
                  title={user.email}
                  className="hidden lg:inline-block truncate max-w-[180px] text-xs text-bbc-muted"
                >
                  {user.email}
                </span>
              )}
              <Link
                to="/account"
                className="rounded-none border border-bbc-border bg-white text-bbc-black hover:border-bbc-black px-2 sm:px-3.5 py-1.5 sm:py-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] whitespace-nowrap transition-colors"
              >
                Account
              </Link>
              {isPhotographer && (
                <Link
                  to="/dashboard"
                  className="rounded-none bg-bbc-accent text-bbc-black hover:bg-bbc-black hover:text-white px-2 sm:px-3.5 py-1.5 sm:py-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] whitespace-nowrap transition-colors"
                >
                  Dashboard
                </Link>
              )}
              <button
                type="button"
                onClick={() => void signOut()}
                className="rounded-none border border-bbc-black bg-bbc-black text-white hover:bg-white hover:text-bbc-black px-2 sm:px-3.5 py-1.5 sm:py-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] whitespace-nowrap transition-colors"
              >
                Log out
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default GalleryHeader;
