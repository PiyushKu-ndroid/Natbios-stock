import type { CheckoutReceipt, GalleryAsset, PurchaseRecord } from '../types/database';
import { formatAssetPrice } from './galleryService';

export const DEMO_PURCHASES_KEY = 'natbios_demo_purchases';

interface StoredDemoPurchase extends PurchaseRecord {
  user_id: string;
}

function createOrderId(): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `NAT-${Date.now().toString(36).toUpperCase()}-${rand}`;
}

export function getDemoPurchases(userId: string): PurchaseRecord[] {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(DEMO_PURCHASES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as StoredDemoPurchase[]).filter((row) => row.user_id === userId);
  } catch {
    return [];
  }
}

export async function initiatePurchase(
  asset: GalleryAsset,
  userId: string
): Promise<CheckoutReceipt> {
  if (!userId) {
    throw new Error('Authentication required.');
  }

  const orderId = createOrderId();
  const createdAt = new Date().toISOString();
  const amountFormatted = formatAssetPrice(asset.price_cents);
  const licenseType = asset.license_type || 'standard';
  const status: CheckoutReceipt['status'] =
    asset.price_cents > 0 ? 'demo_reserved' : 'free_demo_download';

  const message =
    status === 'free_demo_download'
      ? `Free license reserved for "${asset.title}" (Order ${orderId}).`
      : `License reservation confirmed for "${asset.title}" at ${amountFormatted} (Demo Order ${orderId} — non-destructive checkout mode).`;

  const receipt: CheckoutReceipt = {
    orderId,
    asset,
    userId,
    amountFormatted,
    licenseType,
    status,
    createdAt,
    message,
  };

  const demoRecord: StoredDemoPurchase = {
    id: orderId,
    asset_id: asset.id,
    buyer_id: userId,
    user_id: userId,
    amount_paid_cents: asset.price_cents,
    status: status === 'free_demo_download' ? 'completed' : 'demo_reserved',
    created_at: createdAt,
    isDemoReceipt: true,
    media_assets: {
      id: asset.id,
      title: asset.title,
      asset_type: asset.asset_type,
      thumbnail_url: asset.thumbnail_url,
      license_type: licenseType,
      price_cents: asset.price_cents,
    },
  };

  try {
    const raw = localStorage.getItem(DEMO_PURCHASES_KEY);
    const existing: StoredDemoPurchase[] = raw ? (JSON.parse(raw) as StoredDemoPurchase[]) : [];
    const next = [demoRecord, ...(Array.isArray(existing) ? existing : [])].slice(0, 100);
    localStorage.setItem(DEMO_PURCHASES_KEY, JSON.stringify(next));
  } catch {
    // Non-fatal if localStorage is restricted
  }

  return receipt;
}

export const checkoutService = {
  DEMO_PURCHASES_KEY,
  initiatePurchase,
  getDemoPurchases,
};
