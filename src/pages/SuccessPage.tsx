import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SeoHead } from '../components/common/SeoHead';
import { GalleryFooter } from '../components/gallery/GalleryFooter';
import { GalleryHeader } from '../components/gallery/GalleryHeader';
import { SUPABASE_URL, supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/useAuthStore';

type DownloadState = 'verifying' | 'polling' | 'ready' | 'auth_required' | 'error';

export const SuccessPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id') ?? '';
  const assetId = searchParams.get('asset_id') ?? '';

  const user = useAuthStore((s) => s.user);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);

  const [state, setState] = useState<DownloadState>('verifying');
  const [attempt, setAttempt] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('natbios-asset');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const pollDownloadUrl = useCallback(async () => {
    if (!assetId) {
      setState('error');
      setErrorMessage('Missing asset ID in checkout return URL.');
      return;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      setState('auth_required');
      return;
    }

    setState('polling');
    const maxRetries = 5;

    for (let i = 1; i <= maxRetries; i += 1) {
      setAttempt(i);
      try {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/get-download-url`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            asset_id: assetId,
            session_id: sessionId || undefined,
          }),
        });

        if (res.ok) {
          const payload = (await res.json()) as {
            url?: string;
            downloadUrl?: string;
            filename?: string;
          };
          const resolvedUrl = payload.url || payload.downloadUrl || null;
          if (resolvedUrl) {
            setDownloadUrl(resolvedUrl);
            if (payload.filename) setFileName(payload.filename);
            setState('ready');
            return;
          }
        }
      } catch {
        // Retry until maxRetries
      }

      if (i < maxRetries) {
        await new Promise((resolve) => window.setTimeout(resolve, 1800));
      }
    }

    setState('error');
    setErrorMessage(
      'Your payment is being finalized. Please check your Account library in a few moments to download your file.'
    );
  }, [assetId, sessionId]);

  useEffect(() => {
    void pollDownloadUrl();
  }, [pollDownloadUrl, user]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-bbc-black">
      <SeoHead
        title="Purchase Confirmed | NATBIOS Stock Archive"
        description="Your NATBIOS Stock Archive license is confirmed. Download your high-resolution asset."
        path="/success"
      />
      <GalleryHeader sectionLabel="Checkout Complete" />

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-xl border border-bbc-border bg-white p-8 sm:p-10 rounded-none">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-bbc-accentDark mb-2">
            NATBIOS Stock Archive
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-bbc-black mb-4">
            {state === 'ready'
              ? 'Your license is ready.'
              : state === 'auth_required'
                ? 'Sign in to download.'
                : state === 'error'
                  ? 'Finalizing your order'
                  : 'Confirming payment…'}
          </h1>

          {sessionId && (
            <p className="text-xs text-bbc-muted font-mono mb-6 break-all">
              Session: {sessionId}
            </p>
          )}

          {(state === 'verifying' || state === 'polling') && (
            <div className="border border-bbc-border bg-bbc-lightGray p-5 mb-6 flex items-center gap-4">
              <i className="fa-solid fa-circle-notch fa-spin text-xl text-bbc-black" aria-hidden="true" />
              <div className="text-sm text-bbc-darkGray">
                <p className="font-semibold">Generating secure Backblaze B2 download link…</p>
                {attempt > 0 && (
                  <p className="text-xs text-bbc-muted mt-0.5">
                    Verification attempt {attempt} of 5
                  </p>
                )}
              </div>
            </div>
          )}

          {state === 'ready' && downloadUrl && (
            <div className="space-y-4 mb-6">
              <div className="border border-bbc-accent bg-bbc-lightGray p-5 text-sm text-bbc-darkGray">
                <p className="font-semibold text-bbc-black mb-1">
                  <i className="fa-solid fa-check text-bbc-accentDark mr-2" aria-hidden="true" />
                  Payment verified &amp; original file unlocked
                </p>
                <p className="text-xs text-bbc-muted">
                  Your signed download link is active for a limited window. You can also re-download
                  anytime from your Account library.
                </p>
              </div>
              <a
                href={downloadUrl}
                download={fileName}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-bbc-accent text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-[0.1em] text-xs px-6 py-4 transition-colors rounded-none"
              >
                <i className="fa-solid fa-download" aria-hidden="true" />
                Download Original Asset
              </a>
            </div>
          )}

          {state === 'auth_required' && (
            <div className="space-y-4 mb-6">
              <p className="text-sm text-bbc-muted">
                Please sign in with the account used for checkout to unlock your secure download.
              </p>
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="w-full bg-bbc-black text-white hover:bg-bbc-accent hover:text-bbc-black font-bold uppercase tracking-[0.1em] text-xs px-6 py-3.5 transition-colors rounded-none"
              >
                Log In to Download
              </button>
            </div>
          )}

          {state === 'error' && (
            <div className="space-y-4 mb-6">
              <p className="text-sm text-bbc-muted leading-relaxed">{errorMessage}</p>
              <button
                type="button"
                onClick={() => void pollDownloadUrl()}
                className="border border-bbc-black text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-[0.1em] text-xs px-5 py-3 transition-colors rounded-none"
              >
                Retry Download Check
              </button>
            </div>
          )}

          <div className="pt-6 border-t border-bbc-border flex flex-wrap items-center justify-between gap-3 text-xs font-bold uppercase tracking-[0.08em]">
            <Link to="/account" className="text-bbc-black hover:text-bbc-accentDark underline underline-offset-4">
              View Purchased Library
            </Link>
            <Link to="/gallery" className="text-bbc-muted hover:text-bbc-black">
              Back to Stock Archive &rarr;
            </Link>
          </div>
        </div>
      </main>

      <GalleryFooter />
    </div>
  );
};

export default SuccessPage;
