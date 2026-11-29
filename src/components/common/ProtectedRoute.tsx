import React, { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/useAuthStore';
import type { UserRole } from '../../types/database';
import { GalleryHeader } from '../gallery/GalleryHeader';
import { SeoHead } from './SeoHead';

export interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: UserRole;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRole }) => {
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const loading = useAuthStore((s) => s.loading);
  const initialized = useAuthStore((s) => s.initialized);
  const initAuth = useAuthStore((s) => s.initAuth);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);
  const authModalOpen = useAuthStore((s) => s.authModalOpen);

  const promptedRef = useRef(false);

  const seoHead = (
    <SeoHead
      title={requiredRole === 'photographer' ? 'Photographer Portal | NATBIOS' : 'My Account | NATBIOS'}
      description="Sign in to access your NATBIOS Stock Archive account and licensing portal."
      path={location.pathname}
    />
  );

  useEffect(() => {
    if (!initialized) {
      void initAuth();
    }
  }, [initialized, initAuth]);

  useEffect(() => {
    if (initialized && !loading && !user && !promptedRef.current) {
      promptedRef.current = true;
      if (!authModalOpen) {
        openAuthModal('login');
      }
    }
    if (user) {
      promptedRef.current = false;
    }
  }, [initialized, loading, user, authModalOpen, openAuthModal]);

  if (!initialized || loading) {
    return (
      <div
        aria-busy="true"
        className="min-h-[60vh] flex items-center justify-center bg-white px-4 py-16"
      >
        {seoHead}
        <div className="rounded-none border border-bbc-border bg-bbc-lightGray px-8 py-6 text-center max-w-md w-full">
          <p className="text-xs font-bold uppercase tracking-widest text-bbc-muted">
            Verifying authentication…
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-bbc-lightGray">
        {seoHead}
        <GalleryHeader
          sectionLabel={requiredRole === 'photographer' ? 'Photographer Portal' : 'Account'}
        />
        <div className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="rounded-none border border-bbc-border bg-white p-8 md:p-10 max-w-lg w-full">
          <p className="text-[11px] font-bold uppercase tracking-widest text-bbc-accentDark mb-2">
            Protected Portal
          </p>
          <h1 className="font-serif text-3xl font-bold text-bbc-black mb-3">
            Authentication Required
          </h1>
          <p className="text-sm text-bbc-muted mb-6">
            Please log in to your NATBIOS account to access this section.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="rounded-none bg-bbc-accent text-bbc-black font-bold uppercase tracking-widest text-xs px-5 py-3 hover:bg-bbc-black hover:text-white transition-colors"
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('signup')}
              className="rounded-none border border-bbc-black text-bbc-black font-bold uppercase tracking-widest text-xs px-5 py-3 hover:bg-bbc-black hover:text-white transition-colors"
            >
              Create account
            </button>
            <Link
              to="/gallery"
              className="rounded-none border border-bbc-border text-bbc-muted font-bold uppercase tracking-widest text-xs px-5 py-3 hover:border-bbc-black hover:text-bbc-black transition-colors"
            >
              Stock Gallery
            </Link>
            <Link
              to="/"
              className="rounded-none border border-bbc-border text-bbc-muted font-bold uppercase tracking-widest text-xs px-5 py-3 hover:border-bbc-black hover:text-bbc-black transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
        </div>
      </div>
    );
  }

  if (requiredRole === 'photographer') {
    const metaRole = user.user_metadata?.role;
    const effectiveRole: UserRole | undefined =
      profile?.role ??
      (metaRole === 'photographer' || metaRole === 'customer' ? metaRole : undefined);

    if (effectiveRole !== 'photographer') {
      return (
        <div className="min-h-[65vh] flex items-center justify-center bg-bbc-lightGray px-4 py-16">
          {seoHead}
          <div
            role="alert"
            className="rounded-none border border-bbc-border bg-white p-8 md:p-10 max-w-lg w-full"
          >
            <p className="text-[11px] font-bold uppercase tracking-widest text-red-600 mb-2">
              Access Restricted
            </p>
            <h1 className="font-serif text-3xl font-bold text-bbc-black mb-3">
              Photographer Access Only
            </h1>
            <p className="text-sm text-bbc-muted mb-6">
              The Contributor Dashboard is reserved for registered NATBIOS photographers. You can
              view your licensed downloads and purchases in your customer account.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/account"
                className="rounded-none bg-bbc-black text-white font-bold uppercase tracking-widest text-xs px-5 py-3 hover:bg-bbc-accent hover:text-bbc-black transition-colors"
              >
                Go to My Account
              </Link>
              <Link
                to="/gallery"
                className="rounded-none border border-bbc-black text-bbc-black font-bold uppercase tracking-widest text-xs px-5 py-3 hover:bg-bbc-black hover:text-white transition-colors"
              >
                Browse Stock Gallery
              </Link>
            </div>
          </div>
        </div>
      );
    }
  }

  return <>{children}</>;
};

export default ProtectedRoute;
