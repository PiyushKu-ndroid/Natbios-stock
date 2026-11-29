import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LazyImage } from '../components/common/LazyImage';
import { ProtectedRoute } from '../components/common/ProtectedRoute';
import { SeoHead } from '../components/common/SeoHead';
import { GalleryFooter } from '../components/gallery/GalleryFooter';
import { GalleryHeader } from '../components/gallery/GalleryHeader';
import { dashboardService } from '../services/dashboardService';
import { formatAssetPrice } from '../services/galleryService';
import { useAuthStore } from '../stores/useAuthStore';
import type { PurchaseRecord } from '../types/database';

function formatRecordDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatStatusLabel(status: string): string {
  return status.replace(/_/g, ' ').toUpperCase();
}

export const AccountPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const signOut = useAuthStore((s) => s.signOut);

  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const effectiveRole =
    profile?.role ?? (user?.user_metadata?.role === 'photographer' ? 'photographer' : 'customer');
  const displayName =
    profile?.display_name ||
    (typeof user?.user_metadata?.display_name === 'string' &&
      user.user_metadata.display_name.trim()) ||
    user?.email ||
    'Member Account';

  const loadPurchases = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError(null);
    try {
      const records = await dashboardService.fetchCustomerPurchases(user.id);
      setPurchases(records);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load purchase history.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;

    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const records = await dashboardService.fetchCustomerPurchases(user.id);
        if (!cancelled) {
          setPurchases(records);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load purchase history.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col bg-white text-bbc-black">
        <SeoHead
          title="My Account | NATBIOS Stock Archive"
          description="Manage your NATBIOS Stock Archive account, profile, and licensed media purchase history."
          path="/account"
        />
        <GalleryHeader sectionLabel="Customer Account" />

        <main className="flex-1">
          <section className="bg-bbc-lightGray border-b border-bbc-border py-10 sm:py-14">
            <div className="max-w-[1400px] mx-auto px-4 sm:px-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-bbc-accentDark mb-2">
                CUSTOMER ACCOUNT
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-bbc-black">
                {displayName}
              </h1>

              <div className="rounded-none bg-white border border-bbc-border p-5 sm:p-6 mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-center">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-bbc-muted mb-1">
                    Display Name
                  </p>
                  <p className="text-sm font-semibold text-bbc-black truncate">{displayName}</p>
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-bbc-muted mb-1">
                    Email Address
                  </p>
                  <p className="text-sm font-medium text-bbc-black truncate">
                    {user?.email || '—'}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-bbc-muted mb-1.5">
                    Account Role
                  </p>
                  <span
                    className={`rounded-none inline-block px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${
                      effectiveRole === 'photographer'
                        ? 'bg-bbc-accent text-bbc-black'
                        : 'bg-bbc-black text-white'
                    }`}
                  >
                    {effectiveRole}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
                  <Link
                    to="/gallery"
                    className="rounded-none bg-bbc-accent text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-[0.1em] text-[11px] px-4 py-2.5 transition-colors whitespace-nowrap"
                  >
                    Browse Gallery
                  </Link>
                  {effectiveRole === 'photographer' && (
                    <Link
                      to="/dashboard"
                      className="rounded-none border border-bbc-black bg-bbc-black text-white hover:bg-bbc-accent hover:text-bbc-black font-bold uppercase tracking-[0.1em] text-[11px] px-4 py-2.5 transition-colors whitespace-nowrap"
                    >
                      Photographer Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => void signOut()}
                    className="rounded-none border border-bbc-black bg-white text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-[0.1em] text-[11px] px-4 py-2.5 transition-colors whitespace-nowrap"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section id="purchases" className="max-w-[1400px] mx-auto px-4 sm:px-8 py-12">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-bbc-border pb-4 mb-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-bbc-muted mb-1">
                  Licensed Media &amp; Reservations
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-bbc-black">
                  Purchase History
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-bbc-muted">
                  {purchases.length} {purchases.length === 1 ? 'record' : 'records'}
                </span>
                <button
                  type="button"
                  onClick={() => void loadPurchases()}
                  disabled={loading}
                  className="rounded-none border border-bbc-border bg-white text-bbc-black hover:border-bbc-black disabled:opacity-50 text-[11px] font-bold uppercase tracking-[0.1em] px-4 py-2 transition-colors"
                >
                  {loading ? 'Refreshing…' : 'Refresh'}
                </button>
              </div>
            </div>

            {loading && purchases.length === 0 && (
              <div aria-label="Loading purchase history" className="space-y-3">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="rounded-none h-24 w-full shimmer border border-bbc-border"
                  />
                ))}
              </div>
            )}

            {!loading && error && (
              <div
                role="alert"
                className="rounded-none border border-red-400 bg-red-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <p className="text-xs font-semibold text-red-800">{error}</p>
                <button
                  type="button"
                  onClick={() => void loadPurchases()}
                  className="rounded-none border border-bbc-black bg-white text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-[0.1em] text-[11px] px-4 py-2 transition-colors self-start sm:self-auto"
                >
                  Retry
                </button>
              </div>
            )}

            {!loading && !error && purchases.length === 0 && (
              <div className="rounded-none bg-bbc-lightGray border border-bbc-border px-6 py-12 text-center">
                <i
                  aria-hidden="true"
                  className="fa-regular fa-folder-open text-3xl text-bbc-muted mb-3"
                />
                <p className="font-serif text-xl font-bold text-bbc-black mb-2">
                  No licensed assets or demo reservations found yet.
                </p>
                <p className="text-sm text-bbc-muted mb-6 max-w-md mx-auto">
                  Explore the NATBIOS Stock Archive to reserve wildlife photography or 4K footage
                  licenses.
                </p>
                <Link
                  to="/gallery"
                  className="rounded-none inline-block bg-bbc-black text-white hover:bg-bbc-accent hover:text-bbc-black font-bold uppercase tracking-[0.12em] text-xs px-6 py-3 transition-colors"
                >
                  Browse Stock Gallery
                </Link>
              </div>
            )}

            {!error && purchases.length > 0 && (
              <>
                {/* Desktop Table */}
                <div className="hidden md:block border border-bbc-border rounded-none overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-bbc-lightGray border-b border-bbc-border text-[10px] font-bold uppercase tracking-[0.12em] text-bbc-muted">
                      <tr>
                        <th className="py-3.5 px-4">Asset</th>
                        <th className="py-3.5 px-4">Order / Receipt ID</th>
                        <th className="py-3.5 px-4">License</th>
                        <th className="py-3.5 px-4">Amount</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-bbc-border text-sm">
                      {purchases.map((record) => {
                        const title = record.media_assets?.title || 'Licensed Stock Asset';
                        const assetType = record.media_assets?.asset_type || 'photo';
                        const license = record.media_assets?.license_type || 'standard';
                        return (
                          <tr key={record.id} className="hover:bg-bbc-lightGray/50">
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-3.5">
                                <div className="w-16 h-16 shrink-0 bg-bbc-black overflow-hidden border border-bbc-border rounded-none">
                                  <LazyImage
                                    src={record.media_assets?.thumbnail_url || ''}
                                    alt={title}
                                    fallbackSrc="/asset/foggyforest.JPG"
                                    eager={false}
                                    className="w-full h-full"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-serif font-bold text-bbc-black text-base leading-snug">
                                    {title}
                                  </p>
                                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-bbc-muted mt-0.5">
                                    {assetType === 'video' ? '4K Video' : 'Photo'}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4">
                              <span className="font-mono text-xs text-bbc-black block">
                                {record.id}
                              </span>
                              {record.isDemoReceipt && (
                                <span className="rounded-none inline-block mt-1 bg-bbc-accent text-bbc-black text-[10px] font-bold uppercase tracking-[0.08em] px-2 py-0.5">
                                  Demo Reservation
                                </span>
                              )}
                            </td>
                            <td className="py-4 px-4 text-xs font-bold uppercase tracking-[0.08em] text-bbc-black">
                              {license}
                            </td>
                            <td className="py-4 px-4 font-serif font-bold text-base text-bbc-black">
                              {formatAssetPrice(record.amount_paid_cents)}
                            </td>
                            <td className="py-4 px-4">
                              <span className="rounded-none inline-block border border-bbc-border bg-bbc-lightGray text-bbc-black text-[10px] font-bold uppercase tracking-[0.08em] px-2.5 py-1">
                                {formatStatusLabel(record.status)}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-xs text-bbc-muted whitespace-nowrap">
                              {formatRecordDate(record.created_at)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Stacked Cards */}
                <div className="md:hidden space-y-4">
                  {purchases.map((record) => {
                    const title = record.media_assets?.title || 'Licensed Stock Asset';
                    const assetType = record.media_assets?.asset_type || 'photo';
                    const license = record.media_assets?.license_type || 'standard';
                    return (
                      <article
                        key={record.id}
                        className="rounded-none border border-bbc-border bg-white p-4 space-y-3"
                      >
                        <div className="flex gap-3.5 items-start">
                          <div className="w-16 h-16 shrink-0 bg-bbc-black overflow-hidden border border-bbc-border rounded-none">
                            <LazyImage
                              src={record.media_assets?.thumbnail_url || ''}
                              alt={title}
                              fallbackSrc="/asset/foggyforest.JPG"
                              eager={false}
                              className="w-full h-full"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-serif font-bold text-base text-bbc-black leading-snug">
                              {title}
                            </h3>
                            <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-bbc-muted mt-0.5">
                              {assetType === 'video' ? '4K Video' : 'Photo'} · {license} license
                            </p>
                            <p className="font-serif font-bold text-lg text-bbc-black mt-1">
                              {formatAssetPrice(record.amount_paid_cents)}
                            </p>
                          </div>
                        </div>

                        <div className="border-t border-bbc-border pt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="min-w-0">
                            <span className="font-mono text-[11px] text-bbc-black break-all">
                              {record.id}
                            </span>
                            {record.isDemoReceipt && (
                              <span className="rounded-none inline-block ml-2 bg-bbc-accent text-bbc-black text-[10px] font-bold uppercase tracking-[0.08em] px-2 py-0.5">
                                Demo Reservation
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-none border border-bbc-border bg-bbc-lightGray text-bbc-black text-[10px] font-bold uppercase tracking-[0.08em] px-2 py-0.5">
                              {formatStatusLabel(record.status)}
                            </span>
                            <span className="text-[11px] text-bbc-muted">
                              {formatRecordDate(record.created_at)}
                            </span>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        </main>

        <GalleryFooter />
      </div>
    </ProtectedRoute>
  );
};

export default AccountPage;
