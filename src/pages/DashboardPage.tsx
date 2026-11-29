import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LazyImage } from '../components/common/LazyImage';
import { ProtectedRoute } from '../components/common/ProtectedRoute';
import { SeoHead } from '../components/common/SeoHead';
import { GalleryFooter } from '../components/gallery/GalleryFooter';
import { GalleryHeader } from '../components/gallery/GalleryHeader';
import {
  ALLOWED_UPLOAD_MIMES,
  MAX_UPLOAD_BYTES,
  dashboardService,
} from '../services/dashboardService';
import { formatAssetPrice, formatFileBytes } from '../services/galleryService';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import type {
  AssetStatus,
  LicenseType,
  PhotographerAsset,
  PhotographerOverviewStats,
  PurchaseRecord,
  UploadMetadata,
} from '../types/database';

type DashboardTab = 'overview' | 'upload' | 'assets' | 'earnings';

const TAB_ITEMS: Array<{ id: DashboardTab; label: string; icon: string }> = [
  { id: 'overview', label: 'Overview', icon: 'fa-chart-line' },
  { id: 'upload', label: 'Upload', icon: 'fa-cloud-arrow-up' },
  { id: 'assets', label: 'My Assets', icon: 'fa-images' },
  { id: 'earnings', label: 'Earnings', icon: 'fa-wallet' },
];

const UPLOAD_ACCEPT =
  'image/jpeg,image/png,image/webp,image/tiff,image/x-raw,video/mp4,video/quicktime';

function parseTab(raw: string | null): DashboardTab {
  if (raw === 'upload' || raw === 'assets' || raw === 'earnings' || raw === 'overview') {
    return raw;
  }
  return 'overview';
}

function formatDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function statusBadgeClass(status: AssetStatus): string {
  if (status === 'active') {
    return 'bg-bbc-accent text-bbc-black border-bbc-accentDark';
  }
  if (status === 'rejected') {
    return 'bg-red-50 text-red-800 border-red-300';
  }
  return 'bg-bbc-lightGray text-bbc-black border-bbc-border';
}

export const DashboardPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = parseTab(searchParams.get('tab'));

  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const showToast = useToastStore((s) => s.showToast);

  const contributorName =
    profile?.display_name ||
    (typeof user?.user_metadata?.display_name === 'string' &&
      user.user_metadata.display_name.trim()) ||
    user?.email ||
    'Photographer';

  const selectTab = useCallback(
    (tab: DashboardTab) => {
      setSearchParams(tab === 'overview' ? {} : { tab });
    },
    [setSearchParams]
  );

  // Overview state
  const [overview, setOverview] = useState<PhotographerOverviewStats | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [overviewError, setOverviewError] = useState<string | null>(null);

  // My Assets state
  const [myAssets, setMyAssets] = useState<PhotographerAsset[]>([]);
  const [assetsLoading, setAssetsLoading] = useState(false);
  const [assetsError, setAssetsError] = useState<string | null>(null);
  const [assetSearch, setAssetSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Earnings state
  const [earnings, setEarnings] = useState<PurchaseRecord[]>([]);
  const [earningsLoading, setEarningsLoading] = useState(false);
  const [earningsError, setEarningsError] = useState<string | null>(null);

  // Upload state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priceUsd, setPriceUsd] = useState('49.00');
  const [licenseType, setLicenseType] = useState<LicenseType>('standard');
  const [tagsInput, setTagsInput] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<{ assetId: string; cdnKey: string } | null>(
    null
  );

  const loadOverview = useCallback(async () => {
    if (!user?.id) return;
    setOverviewLoading(true);
    setOverviewError(null);
    try {
      const stats = await dashboardService.fetchOverview(user.id);
      setOverview(stats);
    } catch (err) {
      setOverviewError(err instanceof Error ? err.message : 'Unable to load dashboard overview.');
    } finally {
      setOverviewLoading(false);
    }
  }, [user?.id]);

  const loadMyAssets = useCallback(async () => {
    if (!user?.id) return;
    setAssetsLoading(true);
    setAssetsError(null);
    try {
      const rows = await dashboardService.fetchMyAssets(user.id);
      setMyAssets(rows);
    } catch (err) {
      setAssetsError(err instanceof Error ? err.message : 'Unable to load your assets.');
    } finally {
      setAssetsLoading(false);
    }
  }, [user?.id]);

  const loadEarnings = useCallback(async () => {
    if (!user?.id) return;
    setEarningsLoading(true);
    setEarningsError(null);
    try {
      const rows = await dashboardService.fetchEarnings(user.id);
      setEarnings(rows);
    } catch (err) {
      setEarningsError(err instanceof Error ? err.message : 'Unable to load earnings records.');
    } finally {
      setEarningsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    if (activeTab === 'overview') {
      void loadOverview();
    } else if (activeTab === 'assets') {
      void loadMyAssets();
    } else if (activeTab === 'earnings') {
      void loadEarnings();
    }
  }, [activeTab, user?.id, loadOverview, loadMyAssets, loadEarnings]);

  const filteredAssets = useMemo(() => {
    const query = assetSearch.trim().toLowerCase();
    if (!query) return myAssets;
    return myAssets.filter(
      (asset) =>
        asset.title.toLowerCase().includes(query) ||
        asset.asset_type.toLowerCase().includes(query) ||
        asset.status.toLowerCase().includes(query)
    );
  }, [myAssets, assetSearch]);

  const totalEarningsFromListCents = useMemo(
    () =>
      earnings.reduce(
        (sum, row) => sum + (typeof row.amount_paid_cents === 'number' ? row.amount_paid_cents : 0),
        0
      ),
    [earnings]
  );

  const handleConfirmDelete = async (assetId: string) => {
    if (!user?.id) return;
    setDeletingId(assetId);
    try {
      await dashboardService.softDeleteAsset(assetId, user.id);
      setMyAssets((prev) => prev.filter((item) => item.id !== assetId));
      setOverview((prev) =>
        prev
          ? {
              ...prev,
              totalAssets: Math.max(0, prev.totalAssets - 1),
              recentAssets: prev.recentAssets.filter((item) => item.id !== assetId),
            }
          : null
      );
      setConfirmDeleteId(null);
      showToast('Asset deleted.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to delete asset.';
      showToast(msg, 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const validateAndSelectFile = (file: File | null) => {
    setUploadError(null);
    setUploadSuccess(null);
    setUploadProgress(0);

    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (!ALLOWED_UPLOAD_MIMES.has(file.type)) {
      setSelectedFile(null);
      setUploadError(
        `Unsupported file format (${file.type || 'unknown'}). Allowed: JPEG, PNG, WebP, TIFF, RAW, MP4, MOV.`
      );
      return;
    }

    if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
      setSelectedFile(null);
      setUploadError('File size must be between 1 byte and 4 GB.');
      return;
    }

    setSelectedFile(file);
    if (!title.trim()) {
      const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
      if (baseName) {
        setTitle(baseName);
      }
    }
  };

  const handleUploadSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setUploadError(null);
    setUploadSuccess(null);

    if (!selectedFile) {
      setUploadError('Please select a photo or video file to upload.');
      return;
    }

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setUploadError('Please enter a title for this media asset.');
      return;
    }

    const parsedPrice = Number.parseFloat(priceUsd);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setUploadError('Please enter a valid price in USD (0 or greater).');
      return;
    }

    const metadata: UploadMetadata = {
      title: trimmedTitle,
      description: description.trim(),
      price_cents: Math.round(parsedPrice * 100),
      license_type: licenseType,
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    setUploading(true);
    setUploadProgress(0);

    try {
      const result = await dashboardService.uploadAsset(selectedFile, metadata, (pct) => {
        setUploadProgress(pct);
      });
      setUploadSuccess(result);
      setSelectedFile(null);
      setTitle('');
      setDescription('');
      setTagsInput('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      showToast('Media uploaded and submitted for review!', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed. Please try again.';
      setUploadError(msg);
      showToast(msg, 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <ProtectedRoute requiredRole="photographer">
      <div className="min-h-screen flex flex-col bg-white text-bbc-black">
        <SeoHead
          title="Photographer Dashboard | NATBIOS Stock Archive"
          description="Upload stock media, manage your portfolio, and track earnings on NATBIOS."
          path="/dashboard"
        />
        <GalleryHeader sectionLabel="Photographer Dashboard" />

        <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-8 py-8 md:py-12">
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            {/* Sidebar */}
            <aside className="w-full lg:w-[250px] shrink-0">
              <div className="bg-bbc-black text-white p-5 border border-bbc-black rounded-none">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-bbc-accent mb-1.5">
                  CONTRIBUTOR PORTAL
                </p>
                <h1 className="font-serif text-xl font-bold text-white leading-snug break-words">
                  {contributorName}
                </h1>
                {user?.email && (
                  <p className="text-xs text-white/70 mt-1 truncate">{user.email}</p>
                )}
              </div>

              <div
                aria-label="Dashboard navigation"
                className="grid grid-cols-2 sm:grid-cols-4 lg:flex lg:flex-col border border-t-0 border-bbc-border bg-bbc-lightGray rounded-none"
              >
                {TAB_ITEMS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => selectTab(tab.id)}
                      className={`rounded-none flex items-center gap-2.5 px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-[0.1em] border-b lg:border-b border-r sm:border-r lg:border-r-0 border-bbc-border last:border-b-0 transition-colors ${
                        isActive
                          ? 'bg-bbc-black text-white lg:border-l-4 lg:border-l-bbc-accent'
                          : 'bg-bbc-lightGray text-bbc-black hover:bg-white'
                      }`}
                    >
                      <i aria-hidden="true" className={`fa-solid ${tab.icon} text-xs w-4`} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Tab Content */}
            <section className="flex-1 min-w-0 w-full">
              {/* OVERVIEW TAB */}
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  <div className="flex flex-wrap items-end justify-between gap-4 border-b border-bbc-border pb-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-bbc-muted mb-1">
                        Portfolio Summary
                      </p>
                      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-bbc-black">
                        Dashboard Overview
                      </h2>
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => selectTab('upload')}
                        className="rounded-none bg-bbc-accent text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-[0.1em] text-[11px] px-4 py-2.5 transition-colors"
                      >
                        Upload New Media
                      </button>
                      <button
                        type="button"
                        onClick={() => selectTab('assets')}
                        className="rounded-none border border-bbc-black bg-white text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-[0.1em] text-[11px] px-4 py-2.5 transition-colors"
                      >
                        Manage My Assets
                      </button>
                    </div>
                  </div>

                  {overviewLoading && !overview && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                      {[0, 1, 2, 3].map((idx) => (
                        <div
                          key={idx}
                          className="rounded-none h-28 shimmer border border-bbc-border"
                        />
                      ))}
                    </div>
                  )}

                  {!overviewLoading && overviewError && (
                    <div
                      role="alert"
                      className="rounded-none border border-red-400 bg-red-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <p className="text-xs font-semibold text-red-800">{overviewError}</p>
                      <button
                        type="button"
                        onClick={() => void loadOverview()}
                        className="rounded-none border border-bbc-black bg-white text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-[0.1em] text-[11px] px-4 py-2 transition-colors self-start sm:self-auto"
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  {overview && (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                        <div className="rounded-none border border-bbc-border bg-bbc-lightGray p-5">
                          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-bbc-muted mb-2">
                            Total Assets
                          </p>
                          <p className="font-serif text-3xl font-bold text-bbc-black">
                            {overview.totalAssets}
                          </p>
                        </div>

                        <div className="rounded-none border border-bbc-border bg-bbc-lightGray p-5">
                          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-bbc-muted mb-2">
                            Active Listings
                          </p>
                          <p className="font-serif text-3xl font-bold text-bbc-black">
                            {overview.activeAssets}
                          </p>
                        </div>

                        <div className="rounded-none border border-bbc-border bg-bbc-lightGray p-5">
                          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-bbc-muted mb-2">
                            Total Downloads
                          </p>
                          <p className="font-serif text-3xl font-bold text-bbc-black">
                            {overview.totalDownloads}
                          </p>
                        </div>

                        <div className="rounded-none border border-bbc-black bg-bbc-black text-white p-5">
                          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-bbc-accent mb-2">
                            Total Earnings
                          </p>
                          <p className="font-serif text-3xl font-bold text-white">
                            {formatAssetPrice(overview.totalEarningsCents)}
                          </p>
                          <p className="text-[11px] text-white/70 mt-1">
                            {overview.totalSales} completed {overview.totalSales === 1 ? 'sale' : 'sales'}
                          </p>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-serif text-xl font-bold text-bbc-black">
                            Recent Uploads
                          </h3>
                          <button
                            type="button"
                            onClick={() => void loadOverview()}
                            disabled={overviewLoading}
                            className="rounded-none border border-bbc-border bg-white text-bbc-black hover:border-bbc-black disabled:opacity-50 text-[10px] font-bold uppercase tracking-[0.1em] px-3 py-1.5 transition-colors"
                          >
                            {overviewLoading ? 'Refreshing…' : 'Refresh'}
                          </button>
                        </div>

                        {overview.recentAssets.length === 0 ? (
                          <div className="rounded-none border border-bbc-border bg-bbc-lightGray p-8 text-center">
                            <p className="font-serif text-lg font-bold text-bbc-black mb-2">
                              No uploads yet.
                            </p>
                            <p className="text-xs text-bbc-muted mb-5">
                              Submit your first wildlife photograph or 4K clip to start licensing.
                            </p>
                            <button
                              type="button"
                              onClick={() => selectTab('upload')}
                              className="rounded-none bg-bbc-accent text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-[0.1em] text-xs px-5 py-2.5 transition-colors"
                            >
                              Upload Media
                            </button>
                          </div>
                        ) : (
                          <div className="border border-bbc-border rounded-none divide-y divide-bbc-border">
                            {overview.recentAssets.map((asset) => (
                              <div
                                key={asset.id}
                                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white"
                              >
                                <div className="flex items-center gap-3.5 min-w-0">
                                  <div className="w-14 h-14 shrink-0 bg-bbc-black overflow-hidden border border-bbc-border rounded-none">
                                    <LazyImage
                                      src={asset.thumbnail_url || ''}
                                      alt={asset.title}
                                      fallbackSrc="/asset/foggyforest.JPG"
                                      eager={false}
                                      className="w-full h-full"
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="font-serif font-bold text-bbc-black truncate">
                                      {asset.title}
                                    </p>
                                    <p className="text-[11px] text-bbc-muted mt-0.5">
                                      {asset.asset_type === 'video' ? '4K Video' : 'Photo'} ·{' '}
                                      {asset.download_count} downloads ·{' '}
                                      {formatDate(asset.created_at)}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3 shrink-0">
                                  <span
                                    className={`rounded-none border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] ${statusBadgeClass(
                                      asset.status
                                    )}`}
                                  >
                                    {asset.status}
                                  </span>
                                  <span className="font-serif font-bold text-base text-bbc-black">
                                    {formatAssetPrice(asset.price_cents)}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* UPLOAD TAB */}
              {activeTab === 'upload' && (
                <div className="space-y-6">
                  <div className="border-b border-bbc-border pb-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-bbc-muted mb-1">
                      Submit to Archive
                    </p>
                    <h2 className="font-serif text-2xl sm:text-3xl font-bold text-bbc-black">
                      Upload Media
                    </h2>
                  </div>

                  {uploadError && (
                    <div
                      role="alert"
                      className="rounded-none border border-red-400 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800"
                    >
                      {uploadError}
                    </div>
                  )}

                  {uploadSuccess && (
                    <div
                      role="status"
                      className="rounded-none border border-bbc-black bg-bbc-accent/25 px-4 py-3.5 text-xs text-bbc-black space-y-1"
                    >
                      <p className="font-bold uppercase tracking-[0.08em]">
                        Upload Complete — Pending Review
                      </p>
                      <p>
                        Asset ID: <span className="font-mono font-semibold">{uploadSuccess.assetId}</span>
                      </p>
                    </div>
                  )}

                  <form onSubmit={(e) => void handleUploadSubmit(e)} className="space-y-6">
                    {/* Dropzone */}
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragActive(true);
                      }}
                      onDragLeave={() => setDragActive(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragActive(false);
                        const file = e.dataTransfer.files?.[0] ?? null;
                        validateAndSelectFile(file);
                      }}
                      onClick={() => fileInputRef.current?.click()}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          fileInputRef.current?.click();
                        }
                      }}
                      className={`rounded-none border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${
                        dragActive
                          ? 'border-bbc-accent bg-bbc-accent/10'
                          : 'border-bbc-border bg-bbc-lightGray hover:border-bbc-black'
                      }`}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept={UPLOAD_ACCEPT}
                        onChange={(e) => validateAndSelectFile(e.target.files?.[0] ?? null)}
                        className="sr-only"
                        aria-label="Choose media file"
                      />
                      <i
                        aria-hidden="true"
                        className="fa-solid fa-cloud-arrow-up text-3xl text-bbc-black mb-3"
                      />
                      <p className="text-sm font-bold text-bbc-black mb-1">
                        Drop files here or click to browse
                      </p>
                      <p className="text-xs text-bbc-muted">
                        Max 4 GB — JPEG, PNG, WebP, TIFF, RAW, MP4, MOV
                      </p>

                      {selectedFile && (
                        <div className="mt-4 inline-block rounded-none border border-bbc-black bg-white px-4 py-2 text-xs font-semibold text-bbc-black">
                          Selected: {selectedFile.name} (
                          {formatFileBytes(selectedFile.size) || `${selectedFile.size} B`})
                        </div>
                      )}
                    </div>

                    {/* Metadata Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="upload-title"
                          className="block text-[11px] font-bold uppercase tracking-[0.12em] text-bbc-black mb-1.5"
                        >
                          Title *
                        </label>
                        <input
                          id="upload-title"
                          type="text"
                          required
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="e.g., Bengal Tiger in Mist — Jim Corbett"
                          className="rounded-none w-full border border-bbc-border bg-white px-3.5 py-2.5 text-sm text-bbc-black focus:outline-none focus:border-bbc-accent"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="upload-description"
                          className="block text-[11px] font-bold uppercase tracking-[0.12em] text-bbc-black mb-1.5"
                        >
                          Description
                        </label>
                        <textarea
                          id="upload-description"
                          rows={3}
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Field location, species behavior, camera notes..."
                          className="rounded-none w-full border border-bbc-border bg-white px-3.5 py-2.5 text-sm text-bbc-black focus:outline-none focus:border-bbc-accent"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="upload-price"
                          className="block text-[11px] font-bold uppercase tracking-[0.12em] text-bbc-black mb-1.5"
                        >
                          Price (USD)
                        </label>
                        <input
                          id="upload-price"
                          type="number"
                          min="0"
                          step="0.01"
                          value={priceUsd}
                          onChange={(e) => setPriceUsd(e.target.value)}
                          className="rounded-none w-full border border-bbc-border bg-white px-3.5 py-2.5 text-sm text-bbc-black focus:outline-none focus:border-bbc-accent"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="upload-license"
                          className="block text-[11px] font-bold uppercase tracking-[0.12em] text-bbc-black mb-1.5"
                        >
                          License Type
                        </label>
                        <select
                          id="upload-license"
                          value={licenseType}
                          onChange={(e) => setLicenseType(e.target.value as LicenseType)}
                          className="rounded-none w-full border border-bbc-border bg-white px-3.5 py-2.5 text-sm text-bbc-black focus:outline-none focus:border-bbc-accent"
                        >
                          <option value="standard">Standard License</option>
                          <option value="extended">Extended License</option>
                          <option value="editorial">Editorial License</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="upload-tags"
                          className="block text-[11px] font-bold uppercase tracking-[0.12em] text-bbc-black mb-1.5"
                        >
                          Tags (comma-separated)
                        </label>
                        <input
                          id="upload-tags"
                          type="text"
                          value={tagsInput}
                          onChange={(e) => setTagsInput(e.target.value)}
                          placeholder="wildlife, forest, india, 4k-video"
                          className="rounded-none w-full border border-bbc-border bg-white px-3.5 py-2.5 text-sm text-bbc-black focus:outline-none focus:border-bbc-accent"
                        />
                      </div>
                    </div>

                    {(uploading || uploadProgress > 0) && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.08em]">
                          <span>{uploading ? 'Uploading to Archive…' : 'Upload Progress'}</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div
                          role="progressbar"
                          aria-valuenow={uploadProgress}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          className="rounded-none w-full h-3 bg-bbc-lightGray border border-bbc-border overflow-hidden"
                        >
                          <div
                            className="rounded-none h-full bg-bbc-accent transition-all duration-150"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="submit"
                        disabled={uploading}
                        className="rounded-none bg-bbc-black text-white hover:bg-bbc-accent hover:text-bbc-black disabled:opacity-60 font-bold uppercase tracking-[0.12em] text-xs px-7 py-3.5 transition-colors"
                      >
                        {uploading ? 'Uploading…' : 'Submit Media Asset'}
                      </button>
                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() => {
                          setSelectedFile(null);
                          setTitle('');
                          setDescription('');
                          setPriceUsd('49.00');
                          setLicenseType('standard');
                          setTagsInput('');
                          setUploadProgress(0);
                          setUploadError(null);
                          setUploadSuccess(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="rounded-none border border-bbc-border text-bbc-black hover:border-bbc-black disabled:opacity-50 font-bold uppercase tracking-[0.12em] text-xs px-5 py-3.5 transition-colors"
                      >
                        Reset
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* MY ASSETS TAB */}
              {activeTab === 'assets' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-end justify-between gap-4 border-b border-bbc-border pb-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-bbc-muted mb-1">
                        Manage Portfolio
                      </p>
                      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-bbc-black">
                        My Assets
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                      <label htmlFor="my-assets-search" className="sr-only">
                        Search your assets
                      </label>
                      <input
                        id="my-assets-search"
                        type="search"
                        value={assetSearch}
                        onChange={(e) => setAssetSearch(e.target.value)}
                        placeholder="Search your assets by title..."
                        className="rounded-none flex-1 sm:w-64 border border-bbc-border bg-white px-3.5 py-2 text-xs text-bbc-black focus:outline-none focus:border-bbc-accent"
                      />
                      <button
                        type="button"
                        onClick={() => void loadMyAssets()}
                        disabled={assetsLoading}
                        className="rounded-none border border-bbc-border bg-white text-bbc-black hover:border-bbc-black disabled:opacity-50 text-[11px] font-bold uppercase tracking-[0.1em] px-4 py-2 transition-colors"
                      >
                        {assetsLoading ? 'Loading…' : 'Refresh'}
                      </button>
                    </div>
                  </div>

                  {assetsLoading && myAssets.length === 0 && (
                    <div className="space-y-3">
                      {[0, 1, 2].map((idx) => (
                        <div
                          key={idx}
                          className="rounded-none h-20 shimmer border border-bbc-border"
                        />
                      ))}
                    </div>
                  )}

                  {!assetsLoading && assetsError && (
                    <div
                      role="alert"
                      className="rounded-none border border-red-400 bg-red-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <p className="text-xs font-semibold text-red-800">{assetsError}</p>
                      <button
                        type="button"
                        onClick={() => void loadMyAssets()}
                        className="rounded-none border border-bbc-black bg-white text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-[0.1em] text-[11px] px-4 py-2 transition-colors"
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  {!assetsLoading && !assetsError && filteredAssets.length === 0 && (
                    <div className="rounded-none border border-bbc-border bg-bbc-lightGray p-10 text-center">
                      <p className="font-serif text-xl font-bold text-bbc-black mb-2">
                        {myAssets.length === 0
                          ? 'No portfolio assets found.'
                          : 'No assets match your search filter.'}
                      </p>
                      <p className="text-xs text-bbc-muted mb-5">
                        {myAssets.length === 0
                          ? 'Upload your wildlife photography or 4K clips to get started.'
                          : 'Try clearing or adjusting your search query.'}
                      </p>
                      {myAssets.length === 0 ? (
                        <button
                          type="button"
                          onClick={() => selectTab('upload')}
                          className="rounded-none bg-bbc-accent text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-[0.1em] text-xs px-5 py-2.5 transition-colors"
                        >
                          Upload Media
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setAssetSearch('')}
                          className="rounded-none border border-bbc-black bg-white text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-[0.1em] text-xs px-5 py-2.5 transition-colors"
                        >
                          Clear Search
                        </button>
                      )}
                    </div>
                  )}

                  {!assetsError && filteredAssets.length > 0 && (
                    <>
                      {/* Desktop Table */}
                      <div className="hidden md:block border border-bbc-border rounded-none overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead className="bg-bbc-lightGray border-b border-bbc-border text-[10px] font-bold uppercase tracking-[0.12em] text-bbc-muted">
                            <tr>
                              <th className="py-3.5 px-4">Asset</th>
                              <th className="py-3.5 px-4">Type</th>
                              <th className="py-3.5 px-4">Status</th>
                              <th className="py-3.5 px-4">Price</th>
                              <th className="py-3.5 px-4">Downloads</th>
                              <th className="py-3.5 px-4">Created</th>
                              <th className="py-3.5 px-4 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-bbc-border text-sm">
                            {filteredAssets.map((asset) => {
                              const confirming = confirmDeleteId === asset.id;
                              const isDeleting = deletingId === asset.id;
                              return (
                                <tr key={asset.id} className="hover:bg-bbc-lightGray/50">
                                  <td className="py-3.5 px-4">
                                    <div className="flex items-center gap-3">
                                      <div className="w-14 h-14 shrink-0 bg-bbc-black overflow-hidden border border-bbc-border rounded-none">
                                        <LazyImage
                                          src={asset.thumbnail_url || ''}
                                          alt={asset.title}
                                          fallbackSrc="/asset/foggyforest.JPG"
                                          eager={false}
                                          className="w-full h-full"
                                        />
                                      </div>
                                      <span className="font-serif font-bold text-bbc-black">
                                        {asset.title}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-4 text-xs font-bold uppercase tracking-[0.08em] text-bbc-muted">
                                    {asset.asset_type === 'video' ? '4K Video' : 'Photo'}
                                  </td>
                                  <td className="py-3.5 px-4">
                                    <span
                                      className={`rounded-none border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] ${statusBadgeClass(
                                        asset.status
                                      )}`}
                                    >
                                      {asset.status}
                                    </span>
                                  </td>
                                  <td className="py-3.5 px-4 font-serif font-bold text-bbc-black">
                                    {formatAssetPrice(asset.price_cents)}
                                  </td>
                                  <td className="py-3.5 px-4 text-xs font-semibold text-bbc-black">
                                    {asset.download_count}
                                  </td>
                                  <td className="py-3.5 px-4 text-xs text-bbc-muted whitespace-nowrap">
                                    {formatDate(asset.created_at)}
                                  </td>
                                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                    {!confirming ? (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(asset.id)}
                                        className="rounded-none border border-bbc-border text-bbc-black hover:border-red-600 hover:text-red-700 text-[10px] font-bold uppercase tracking-[0.1em] px-3 py-1.5 transition-colors"
                                      >
                                        Delete
                                      </button>
                                    ) : (
                                      <div className="inline-flex items-center gap-1.5">
                                        <button
                                          type="button"
                                          disabled={isDeleting}
                                          onClick={() => void handleConfirmDelete(asset.id)}
                                          className="rounded-none bg-red-700 text-white hover:bg-red-800 disabled:opacity-50 text-[10px] font-bold uppercase tracking-[0.08em] px-2.5 py-1.5 transition-colors"
                                        >
                                          {isDeleting ? 'Deleting…' : 'Confirm'}
                                        </button>
                                        <button
                                          type="button"
                                          disabled={isDeleting}
                                          onClick={() => setConfirmDeleteId(null)}
                                          className="rounded-none border border-bbc-border text-bbc-black hover:border-bbc-black text-[10px] font-bold uppercase tracking-[0.08em] px-2.5 py-1.5 transition-colors"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* Mobile Cards */}
                      <div className="md:hidden space-y-4">
                        {filteredAssets.map((asset) => {
                          const confirming = confirmDeleteId === asset.id;
                          const isDeleting = deletingId === asset.id;
                          return (
                            <article
                              key={asset.id}
                              className="rounded-none border border-bbc-border bg-white p-4 space-y-3"
                            >
                              <div className="flex gap-3.5 items-start">
                                <div className="w-16 h-16 shrink-0 bg-bbc-black overflow-hidden border border-bbc-border rounded-none">
                                  <LazyImage
                                    src={asset.thumbnail_url || ''}
                                    alt={asset.title}
                                    fallbackSrc="/asset/foggyforest.JPG"
                                    eager={false}
                                    className="w-full h-full"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <h3 className="font-serif font-bold text-base text-bbc-black leading-snug">
                                    {asset.title}
                                  </h3>
                                  <p className="text-[11px] text-bbc-muted mt-0.5">
                                    {asset.asset_type === 'video' ? '4K Video' : 'Photo'} ·{' '}
                                    {asset.download_count} downloads
                                  </p>
                                  <div className="flex items-center gap-2 mt-2">
                                    <span
                                      className={`rounded-none border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] ${statusBadgeClass(
                                        asset.status
                                      )}`}
                                    >
                                      {asset.status}
                                    </span>
                                    <span className="font-serif font-bold text-base text-bbc-black">
                                      {formatAssetPrice(asset.price_cents)}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="border-t border-bbc-border pt-3 flex items-center justify-between gap-2">
                                <span className="text-[11px] text-bbc-muted">
                                  {formatDate(asset.created_at)}
                                </span>
                                {!confirming ? (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(asset.id)}
                                    className="rounded-none border border-bbc-border text-bbc-black hover:border-red-600 hover:text-red-700 text-[10px] font-bold uppercase tracking-[0.1em] px-3 py-1.5 transition-colors"
                                  >
                                    Delete
                                  </button>
                                ) : (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      disabled={isDeleting}
                                      onClick={() => void handleConfirmDelete(asset.id)}
                                      className="rounded-none bg-red-700 text-white hover:bg-red-800 disabled:opacity-50 text-[10px] font-bold uppercase tracking-[0.08em] px-2.5 py-1.5 transition-colors"
                                    >
                                      {isDeleting ? 'Deleting…' : 'Confirm'}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isDeleting}
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="rounded-none border border-bbc-border text-bbc-black hover:border-bbc-black text-[10px] font-bold uppercase tracking-[0.08em] px-2.5 py-1.5 transition-colors"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                )}
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* EARNINGS TAB */}
              {activeTab === 'earnings' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-end justify-between gap-4 border-b border-bbc-border pb-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-bbc-muted mb-1">
                        Royalties &amp; Sales
                      </p>
                      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-bbc-black">
                        Earnings
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => void loadEarnings()}
                      disabled={earningsLoading}
                      className="rounded-none border border-bbc-border bg-white text-bbc-black hover:border-bbc-black disabled:opacity-50 text-[11px] font-bold uppercase tracking-[0.1em] px-4 py-2 transition-colors"
                    >
                      {earningsLoading ? 'Refreshing…' : 'Refresh'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-none border border-bbc-black bg-bbc-black text-white p-5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-bbc-accent mb-2">
                        Total Earnings
                      </p>
                      <p className="font-serif text-3xl font-bold text-white">
                        {formatAssetPrice(totalEarningsFromListCents)}
                      </p>
                    </div>
                    <div className="rounded-none border border-bbc-border bg-bbc-lightGray p-5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-bbc-muted mb-2">
                        Completed Sales
                      </p>
                      <p className="font-serif text-3xl font-bold text-bbc-black">
                        {earnings.length}
                      </p>
                    </div>
                  </div>

                  {earningsLoading && earnings.length === 0 && (
                    <div className="space-y-3">
                      {[0, 1, 2].map((idx) => (
                        <div
                          key={idx}
                          className="rounded-none h-16 shimmer border border-bbc-border"
                        />
                      ))}
                    </div>
                  )}

                  {!earningsLoading && earningsError && (
                    <div
                      role="alert"
                      className="rounded-none border border-red-400 bg-red-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <p className="text-xs font-semibold text-red-800">{earningsError}</p>
                      <button
                        type="button"
                        onClick={() => void loadEarnings()}
                        className="rounded-none border border-bbc-black bg-white text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-[0.1em] text-[11px] px-4 py-2 transition-colors"
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  {!earningsLoading && !earningsError && earnings.length === 0 && (
                    <div className="rounded-none border border-bbc-border bg-bbc-lightGray p-10 text-center">
                      <p className="font-serif text-xl font-bold text-bbc-black mb-2">
                        No completed sales recorded yet.
                      </p>
                      <p className="text-xs text-bbc-muted">
                        Completed license purchases for your approved assets will appear here.
                      </p>
                    </div>
                  )}

                  {!earningsError && earnings.length > 0 && (
                    <>
                      <div className="hidden md:block border border-bbc-border rounded-none overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead className="bg-bbc-lightGray border-b border-bbc-border text-[10px] font-bold uppercase tracking-[0.12em] text-bbc-muted">
                            <tr>
                              <th className="py-3.5 px-4">Date</th>
                              <th className="py-3.5 px-4">Asset</th>
                              <th className="py-3.5 px-4">License</th>
                              <th className="py-3.5 px-4">Status</th>
                              <th className="py-3.5 px-4 text-right">Amount</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-bbc-border text-sm">
                            {earnings.map((row) => (
                              <tr key={row.id} className="hover:bg-bbc-lightGray/50">
                                <td className="py-3.5 px-4 text-xs text-bbc-muted whitespace-nowrap">
                                  {formatDate(row.created_at)}
                                </td>
                                <td className="py-3.5 px-4 font-serif font-bold text-bbc-black">
                                  {row.media_assets?.title || 'Licensed Asset'}
                                </td>
                                <td className="py-3.5 px-4 text-xs font-bold uppercase tracking-[0.08em] text-bbc-black">
                                  {row.media_assets?.license_type || 'standard'}
                                </td>
                                <td className="py-3.5 px-4">
                                  <span className="rounded-none bg-bbc-accent text-bbc-black text-[10px] font-bold uppercase tracking-[0.08em] px-2.5 py-1">
                                    {row.status}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 text-right font-serif font-bold text-base text-bbc-black">
                                  {formatAssetPrice(row.amount_paid_cents)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="md:hidden space-y-3">
                        {earnings.map((row) => (
                          <article
                            key={row.id}
                            className="rounded-none border border-bbc-border bg-white p-4 space-y-2"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-serif font-bold text-base text-bbc-black">
                                {row.media_assets?.title || 'Licensed Asset'}
                              </h3>
                              <span className="font-serif font-bold text-base text-bbc-black shrink-0">
                                {formatAssetPrice(row.amount_paid_cents)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-xs text-bbc-muted">
                              <span className="uppercase font-bold tracking-[0.08em]">
                                {row.media_assets?.license_type || 'standard'} · {row.status}
                              </span>
                              <span>{formatDate(row.created_at)}</span>
                            </div>
                          </article>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </section>
          </div>
        </main>

        <GalleryFooter />
      </div>
    </ProtectedRoute>
  );
};

export default DashboardPage;
