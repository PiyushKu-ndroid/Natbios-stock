import React, { useEffect } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthModal } from './components/common/AuthModal';
import { PageTransition } from './components/common/PageTransition';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { ToastContainer } from './components/common/ToastContainer';
import { AccountPage } from './pages/AccountPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { ArticlesPage } from './pages/ArticlesPage';
import { DashboardPage } from './pages/DashboardPage';
import { GalleryPage } from './pages/GalleryPage';
import { LandingPage } from './pages/LandingPage';
import { NbAdminPage } from './pages/NbAdminPage';
import { SuccessPage } from './pages/SuccessPage';
import { ScrollProgressBar } from './components/common/ScrollProgressBar';
import { useAuthStore } from './stores/useAuthStore';

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, [location.pathname, location.hash]);

  return (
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
