import { SUPABASE_URL, supabase } from '../lib/supabase';
import type { CheckoutReceipt, GalleryAsset, PurchaseRecord } from '../types/database';
import { formatAssetPrice } from './galleryService';

export const DEMO_PURCHASES_KEY = 'natbios_demo_purchases';

interface StoredDemoPurchase extends PurchaseRecord {
  user_id: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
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

export async function startRazorpayCheckout(
  asset: GalleryAsset,
  userEmail?: string
): Promise<{ mode: 'free'; downloadUrl: string } | { mode: 'razorpay_opened' }> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error('Please log in to continue.');
  }

  // Free assets bypass payment and get a signed B2 download URL directly
  if (asset.price_cents <= 0) {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/get-download-url`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ asset_id: asset.id }),
    });

    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new Error(txt || 'Unable to fetch free download URL.');
    }

    const payload = (await res.json()) as { url?: string; downloadUrl?: string };
    const downloadUrl = payload.url || payload.downloadUrl || '';
    if (!downloadUrl) throw new Error('Download URL was empty.');
    return { mode: 'free', downloadUrl };
  }

  // Paid assets create a Razorpay Order via Edge Function
  const orderRes = await fetch(`${SUPABASE_URL}/functions/v1/create-razorpay-order`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({
      asset_id: asset.id,
      license_type: asset.license_type || 'standard',
    }),
  });

  if (!orderRes.ok) {
    const errPayload = (await orderRes.json().catch(() => ({}))) as { error?: string };
    throw new Error(errPayload.error || `Checkout setup failed (HTTP ${orderRes.status}).`);
  }

  const orderData = (await orderRes.json()) as {
    orderId: string;
    amount: number;
    currency: string;
    keyId: string;
    assetTitle: string;
  };

  if (typeof window === 'undefined' || typeof window.Razorpay !== 'function') {
    throw new Error('Razorpay checkout script failed to load. Please refresh and try again.');
  }

  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay!({
      key: orderData.keyId,
      amount: orderData.amount,
      currency: orderData.currency,
      name: 'NATBIOS Stock',
      description: `${orderData.assetTitle} (${asset.license_type || 'standard'} license)`,
      order_id: orderData.orderId,
      prefill: {
        email: userEmail || '',
      },
      theme: {
        color: '#a4ea64',
      },
      handler: async (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        try {
          await fetch(`${SUPABASE_URL}/functions/v1/verify-razorpay-payment`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${session.access_token}`,
            },
            body: JSON.stringify(response),
          });
        } catch {
          // Webhook will finalize if immediate verification call fails
        }
        window.location.href = `/success?session_id=${encodeURIComponent(
          response.razorpay_payment_id
        )}&asset_id=${encodeURIComponent(asset.id)}`;
      },
      modal: {
        ondismiss: () => {
          reject(new Error('Payment cancelled.'));
        },
      },
    });

    rzp.open();
    resolve({ mode: 'razorpay_opened' });
  });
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
  startRazorpayCheckout,
  initiatePurchase,
  getDemoPurchases,
};
