export type AssetType = 'photo' | 'video';
export type LicenseType = 'standard' | 'extended' | 'editorial';
export type AssetStatus = 'active' | 'pending' | 'rejected';
export type UserRole = 'customer' | 'photographer';
export type LeadType = 'pledge' | 'waitlist' | 'newsletter';

export interface GalleryAsset {
  id: string;
  title: string;
  description: string | null;
  asset_type: AssetType;
  mime_type: string | null;
  file_size_bytes: number | null;
  thumbnail_url: string | null;
  preview_url: string | null;
  cdn_key: string | null;
  width_px: number | null;
  height_px: number | null;
  duration_secs: number | null;
  camera_make: string | null;
  camera_model: string | null;
  focal_length_mm: number | null;
  iso: number | null;
  aperture: number | string | null;
  price_cents: number;
  license_type: LicenseType | string;
  status: AssetStatus;
  download_count: number;
  created_at: string;
  photographer_name: string | null;
  photographer_avatar: string | null;
  tags: string[] | null;
}

export interface GalleryTag {
  id: number;
  name: string;
  usage_count: number;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  category: string;
  location: string | null;
  excerpt: string | null;
  body: string | null;
  cover_image: string | null;
  author: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  role: UserRole;
}

export interface PhotographerAsset {
  id: string;
  title: string;
  asset_type: AssetType;
  price_cents: number;
  status: AssetStatus;
  download_count: number;
  thumbnail_url: string | null;
  created_at: string;
}

export interface PurchaseAssetSummary {
  id: string;
  title: string;
  asset_type?: AssetType;
  thumbnail_url?: string | null;
  license_type: LicenseType | string;
  price_cents?: number;
  photographer_id?: string;
}

export interface PurchaseRecord {
  id: string;
  asset_id?: string;
  buyer_id?: string;
  user_id?: string;
  amount_paid_cents: number;
  status: string;
  created_at: string;
  media_assets: PurchaseAssetSummary | null;
  isDemoReceipt?: boolean;
}

export interface PhotographerOverviewStats {
  totalAssets: number;
  activeAssets: number;
  totalDownloads: number;
  totalSales: number;
  totalEarningsCents: number;
  recentAssets: PhotographerAsset[];
}

export interface UploadMetadata {
  title: string;
  description: string;
  price_cents: number;
  license_type: LicenseType;
  tags: string[];
}

export interface PresignedUploadResponse {
  uploadUrl: string;
  cdnKey: string;
  assetId: string;
}

export interface CheckoutReceipt {
  orderId: string;
  asset: GalleryAsset;
  userId: string;
  amountFormatted: string;
  licenseType: LicenseType | string;
  status: 'demo_reserved' | 'free_demo_download';
  createdAt: string;
  message: string;
}

export interface LeadAuditEntry {
  id: string;
  type: LeadType;
  payload: Record<string, string>;
  submittedAt: string;
}

export interface LeadSubmissionResult {
  ok: boolean;
  message: string;
  entry?: LeadAuditEntry;
}
