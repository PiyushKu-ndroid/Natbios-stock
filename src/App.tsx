import React, { Suspense, lazy, useEffect } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthModal } from './components/common/AuthModal';
import { PageTransition } from './components/common/PageTransition';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { ScrollProgressBar } from './components/common/ScrollProgressBar';
import { ToastContainer } from './components/common/ToastContainer';
import { LandingPage } from './pages/LandingPage';
import { useAuthStore } from './stores/useAuthStore';

const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const ArticlesPage = lazy(() => import('./pages/ArticlesPage'));
const ArticleDetailPage = lazy(() => import('./pages/ArticleDetailPage'));
const ExploreDetailPage = lazy(() => import('./pages/ExploreDetailPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const NbAdminPage = lazy(() => import('./pages/NbAdminPage'));
const SuccessPage = lazy(() => import('./pages/SuccessPage'));

const RouteFallback: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-white text-bbc-black">
    <div className="text-center">
      <div className="w-8 h-8 border-2 border-bbc-black border-t-bbc-accent rounded-[9999px] animate-spin mx-auto mb-3" />
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-bbc-muted">
        Loading NATBIOS…
      </p>
    </div>
  </div>
);

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, [location.pathname, location.hash]);

  return (
    <Suspense fallback={<RouteFallback />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <PageTransition>
                <LandingPage />
              </PageTransition>
            }
          />
          <Route
            path="/gallery"
            element={
              <PageTransition>
                <GalleryPage />
              </PageTransition>
            }
          />
          <Route
            path="/articles"
            element={
              <PageTransition>
                <ArticlesPage />
              </PageTransition>
            }
          />
          <Route
            path="/articles/:slug"
            element={
              <PageTransition>
                <ArticleDetailPage />
              </PageTransition>
            }
          />
          <Route
            path="/article"
            element={
              <PageTransition>
                <ArticleDetailPage />
              </PageTransition>
            }
          />
          <Route
            path="/explore/:slug"
            element={
              <PageTransition>
                <ExploreDetailPage />
              </PageTransition>
            }
          />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <PageTransition>
                  <AccountPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute requiredRole="photographer">
                <PageTransition>
                  <DashboardPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/success"
            element={
              <PageTransition>
                <SuccessPage />
              </PageTransition>
            }
          />
          <Route
            path="/nbadmin"
            element={
              <ProtectedRoute>
                <PageTransition>
                  <NbAdminPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
};

export const App: React.FC = () => {
  const initAuth = useAuthStore((s) => s.initAuth);

  useEffect(() => {
    void initAuth();
  }, [initAuth]);

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ScrollProgressBar />
        <AnimatedRoutes />
        <ToastContainer />
        <AuthModal />
      </BrowserRouter>
    </MotionConfig>
  );
};

export default App;
