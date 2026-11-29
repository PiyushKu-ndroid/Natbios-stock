import { SUPABASE_URL, supabase } from '../lib/supabase';
import type {
  PhotographerAsset,
  PhotographerOverviewStats,
  PresignedUploadResponse,
  PurchaseRecord,
  UploadMetadata,
} from '../types/database';
import { getDemoPurchases } from './checkoutService';

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024 * 1024; // 4 GB

export const ALLOWED_UPLOAD_MIMES = new Set<string>([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/tiff',
  'image/x-raw',
  'video/mp4',
  'video/quicktime',
]);

export async function fetchMyAssets(userId: string): Promise<PhotographerAsset[]> {
  const { data, error } = await supabase
    .from('media_assets')
    .select('id, title, asset_type, price_cents, status, download_count, thumbnail_url, created_at')
    .eq('photographer_id', userId)
    .eq('is_deleted', false)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as PhotographerAsset[];
}

export async function softDeleteAsset(assetId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('media_assets')
    .update({ is_deleted: true })
    .eq('id', assetId)
    .eq('photographer_id', userId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function fetchEarnings(userId: string): Promise<PurchaseRecord[]> {
  const { data, error } = await supabase
    .from('purchases')
    .select(
      'id, asset_id, amount_paid_cents, status, created_at, media_assets!inner(id, title, license_type, photographer_id)'
    )
    .eq('media_assets.photographer_id', userId)
    .eq('status', 'completed')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as unknown) as PurchaseRecord[];
}

export async function fetchOverview(userId: string): Promise<PhotographerOverviewStats> {
  const assets = await fetchMyAssets(userId);

  let totalSales = 0;
  let totalEarningsCents = 0;

  try {
    const { data: purchaseRows, error: purchaseError } = await supabase
      .from('purchases')
      .select('amount_paid_cents, asset_id, media_assets!inner(photographer_id)')
      .eq('media_assets.photographer_id', userId)
      .eq('status', 'completed');

    if (!purchaseError && Array.isArray(purchaseRows)) {
      totalSales = purchaseRows.length;
      totalEarningsCents = purchaseRows.reduce(
        (sum, row) => sum + (typeof row.amount_paid_cents === 'number' ? row.amount_paid_cents : 0),
        0
      );
    }
  } catch {
    // Gracefully degrade earnings if purchases are unavailable
  }

  const totalAssets = assets.length;
  const activeAssets = assets.filter((a) => a.status === 'active').length;
  const totalDownloads = assets.reduce(
    (sum, a) => sum + (typeof a.download_count === 'number' ? a.download_count : 0),
    0
  );

  return {
    totalAssets,
    activeAssets,
    totalDownloads,
    totalSales,
    totalEarningsCents,
    recentAssets: assets.slice(0, 10),
  };
}

export async function fetchCustomerPurchases(userId: string): Promise<PurchaseRecord[]> {
  const demoRows = getDemoPurchases(userId);
  let dbRows: PurchaseRecord[] = [];

  try {
    const { data, error } = await supabase
      .from('purchases')
      .select('*, media_assets(id, title, asset_type, thumbnail_url, license_type, price_cents)')
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data)) {
      const typed = (data as unknown) as PurchaseRecord[];
      dbRows = typed.filter((row) =>
        row.buyer_id ? row.buyer_id === userId : row.user_id ? row.user_id === userId : true
      );
    }
  } catch {
    // Fallback to demo purchases when DB query is unavailable
  }

  const seenIds = new Set<string>();
  const merged: PurchaseRecord[] = [];
  for (const row of [...demoRows, ...dbRows]) {
    if (!seenIds.has(row.id)) {
      seenIds.add(row.id);
      merged.push(row);
    }
  }
  return merged;
}

export async function requestPresignedUrl(
  file: File,
  metadata: UploadMetadata
): Promise<PresignedUploadResponse> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error('Authentication required to upload.');
  }

  const response = await fetch(`${SUPABASE_URL}/functions/v1/get-upload-url`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type,
      ...metadata,
    }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(text || `Failed to obtain upload URL (HTTP ${response.status}).`);
  }

  return (await response.json()) as PresignedUploadResponse;
}

export function uploadToB2(
  presignedUrl: string,
  file: File,
  onProgress?: (pct: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', presignedUrl, true);
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const pct = Math.min(100, Math.round((event.loaded / event.total) * 100));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100);
        resolve();
      } else {
        reject(new Error(`B2 upload failed with HTTP ${xhr.status}.`));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading to storage.'));
    };

    xhr.send(file);
  });
}

export async function finalizeUpload(
  assetId: string,
  updates?: {
    status?: 'active' | 'pending';
    thumbnail_url?: string | null;
    preview_url?: string | null;
    width_px?: number | null;
    height_px?: number | null;
    duration_secs?: number | null;
  }
): Promise<void> {
  const payload: Record<string, unknown> = {
    status: updates?.status ?? 'pending',
    thumbnail_url: updates?.thumbnail_url ?? null,
    preview_url: updates?.preview_url ?? null,
  };
  if (typeof updates?.width_px === 'number') payload.width_px = updates.width_px;
  if (typeof updates?.height_px === 'number') payload.height_px = updates.height_px;
  if (typeof updates?.duration_secs === 'number') payload.duration_secs = updates.duration_secs;

  const { error } = await supabase.from('media_assets').update(payload).eq('id', assetId);

  if (error) {
    throw new Error(error.message);
  }
}

interface VideoMetaResult {
  blob: Blob | null;
  previewBlob: Blob | null;
  previewMime: string;
  width: number | null;
  height: number | null;
  durationSecs: number | null;
}

function recordCanvasPreview(
  video: HTMLVideoElement,
  width: number,
  height: number
): Promise<{ blob: Blob | null; mime: string }> {
  return new Promise((resolve) => {
    if (typeof MediaRecorder === 'undefined') {
      resolve({ blob: null, mime: '' });
      return;
    }

    const mimeCandidates = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ];
    const mime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
    if (!mime) {
      resolve({ blob: null, mime: '' });
      return;
    }

    try {
      const canvas = document.createElement('canvas');
      const maxW = 640;
      const scale = width > maxW ? maxW / width : 1;
      canvas.width = Math.max(320, Math.round(width * scale));
      canvas.height = Math.max(180, Math.round(height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx || typeof canvas.captureStream !== 'function') {
        resolve({ blob: null, mime: '' });
        return;
      }

      const stream = canvas.captureStream(24);
      const recorder = new MediaRecorder(stream, {
        mimeType: mime,
        videoBitsPerSecond: 700_000,
      });
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (chunks.length === 0) {
          resolve({ blob: null, mime: '' });
          return;
        }
        resolve({ blob: new Blob(chunks, { type: mime }), mime });
      };

      let rafId = 0;
      const drawFrame = () => {
        if (video.paused || video.ended) return;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        rafId = window.requestAnimationFrame(drawFrame);
      };

      video.currentTime = 0;
      recorder.start(250);
      void video.play().then(() => {
        drawFrame();
      }).catch(() => {
        window.cancelAnimationFrame(rafId);
        if (recorder.state !== 'inactive') recorder.stop();
      });

      const clipMs = Math.min(4500, Math.max(2000, (video.duration || 4) * 1000));
      window.setTimeout(() => {
        window.cancelAnimationFrame(rafId);
        video.pause();
        if (recorder.state !== 'inactive') recorder.stop();
      }, clipMs);
    } catch {
      resolve({ blob: null, mime: '' });
    }
  });
}

function extractVideoThumbnail(file: File): Promise<VideoMetaResult> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined' || !file.type.startsWith('video/')) {
      resolve({
        blob: null,
        previewBlob: null,
        previewMime: '',
        width: null,
        height: null,
        durationSecs: null,
      });
      return;
    }

    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;

    const cleanup = () => {
      URL.revokeObjectURL(url);
      video.removeAttribute('src');
    };

    const timeout = window.setTimeout(() => {
      cleanup();
      resolve({
        blob: null,
        previewBlob: null,
        previewMime: '',
        width: null,
        height: null,
        durationSecs: null,
      });
    }, 15_000);

    video.onloadeddata = () => {
      const targetTime = Number.isFinite(video.duration) && video.duration > 1 ? 0.8 : 0;
      try {
        video.currentTime = targetTime;
      } catch {
        window.clearTimeout(timeout);
        cleanup();
        resolve({
          blob: null,
          previewBlob: null,
          previewMime: '',
          width: null,
          height: null,
          durationSecs: null,
        });
      }
    };

    video.onseeked = () => {
      video.onseeked = null;
      const w = video.videoWidth || 640;
      const h = video.videoHeight || 360;
      const durationSecs =
        Number.isFinite(video.duration) && video.duration > 0
          ? Math.round(video.duration)
          : null;

      try {
        const canvas = document.createElement('canvas');
        const maxWidth = 960;
        const scale = w > maxWidth ? maxWidth / w : 1;
        canvas.width = Math.round(w * scale);
        canvas.height = Math.round(h * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          window.clearTimeout(timeout);
          cleanup();
          resolve({
            blob: null,
            previewBlob: null,
            previewMime: '',
            width: w,
            height: h,
            durationSecs,
          });
          return;
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (thumbBlob) => {
            void recordCanvasPreview(video, w, h).then(({ blob: previewBlob, mime }) => {
              window.clearTimeout(timeout);
              cleanup();
              resolve({
                blob: thumbBlob,
                previewBlob,
                previewMime: mime,
                width: w,
                height: h,
                durationSecs,
              });
            });
          },
          'image/jpeg',
          0.85
        );
      } catch {
        window.clearTimeout(timeout);
        cleanup();
        resolve({
          blob: null,
          previewBlob: null,
          previewMime: '',
          width: w,
          height: h,
          durationSecs,
        });
      }
    };

    video.onerror = () => {
      window.clearTimeout(timeout);
      cleanup();
      resolve({
        blob: null,
        previewBlob: null,
        previewMime: '',
        width: null,
        height: null,
        durationSecs: null,
      });
    };

    video.src = url;
  });
}

export async function generateThumbnail(assetId: string): Promise<void> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error('Authentication required.');
  }

  const response = await fetch(`${SUPABASE_URL}/functions/v1/generate-thumbnail`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ assetId }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(text || `Thumbnail generation failed (HTTP ${response.status}).`);
  }
}

export async function uploadAsset(
  file: File,
  metadata: UploadMetadata,
  onProgress?: (pct: number) => void
): Promise<{ assetId: string; cdnKey: string }> {
  if (!ALLOWED_UPLOAD_MIMES.has(file.type)) {
    throw new Error(
      `Unsupported file format (${file.type || 'unknown'}). Allowed: JPEG, PNG, WebP, TIFF, RAW, MP4, MOV.`
    );
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error('File size must be between 1 byte and 4 GB.');
  }

  const isVideo = file.type.startsWith('video/');
  const videoMeta = isVideo ? await extractVideoThumbnail(file) : null;

  const { uploadUrl, cdnKey, assetId } = await requestPresignedUrl(file, metadata);
  await uploadToB2(uploadUrl, file, onProgress);

  if (isVideo) {
    let thumbUrl: string | null = null;
    let previewUrl: string | null = null;

    if (videoMeta?.blob) {
      const thumbPath = `video-thumbs/${assetId}.jpg`;
      const { error: thumbErr } = await supabase.storage
        .from('thumbnails')
        .upload(thumbPath, videoMeta.blob, { contentType: 'image/jpeg', upsert: true });
      if (!thumbErr) {
        const { data: pub } = supabase.storage.from('thumbnails').getPublicUrl(thumbPath);
        thumbUrl = pub.publicUrl;
      }
    }

    if (videoMeta?.previewBlob) {
      const previewPath = `video-previews/${assetId}.webm`;
      const { error: prevErr } = await supabase.storage
        .from('thumbnails')
        .upload(previewPath, videoMeta.previewBlob, {
          contentType: videoMeta.previewMime || 'video/webm',
          upsert: true,
        });
      if (!prevErr) {
        const { data: pub } = supabase.storage.from('thumbnails').getPublicUrl(previewPath);
        previewUrl = pub.publicUrl;
      }
    }

    await finalizeUpload(assetId, {
      status: 'active',
      thumbnail_url: thumbUrl,
      preview_url: previewUrl,
      width_px: videoMeta?.width ?? null,
      height_px: videoMeta?.height ?? null,
      duration_secs: videoMeta?.durationSecs ?? null,
    });
  } else {
    await finalizeUpload(assetId);
    try {
      await generateThumbnail(assetId);
    } catch {
      // Best-effort: thumbnail generation may complete asynchronously
    }
  }

  return { assetId, cdnKey };
}

export const dashboardService = {
  MAX_UPLOAD_BYTES,
  ALLOWED_UPLOAD_MIMES,
  fetchOverview,
  fetchMyAssets,
  softDeleteAsset,
  fetchEarnings,
  fetchCustomerPurchases,
  requestPresignedUrl,
  uploadToB2,
  finalizeUpload,
  generateThumbnail,
  uploadAsset,
};
