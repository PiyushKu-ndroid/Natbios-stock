import React, { useEffect, useRef, useState } from 'react';
import { useAuthStore } from '../../stores/useAuthStore';
import type { UserRole } from '../../types/database';

export const AuthModal: React.FC = () => {
  const authModalOpen = useAuthStore((s) => s.authModalOpen);
  const authModalMode = useAuthStore((s) => s.authModalMode);
  const closeAuthModal = useAuthStore((s) => s.closeAuthModal);
  const setAuthMode = useAuthStore((s) => s.setAuthMode);
  const signIn = useAuthStore((s) => s.signIn);
  const signUp = useAuthStore((s) => s.signUp);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<UserRole>('customer');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const emailInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!authModalOpen) return;

    setErrorMsg(null);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = setTimeout(() => {
      emailInputRef.current?.focus();
    }, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeAuthModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [authModalOpen, closeAuthModal]);

  useEffect(() => {
    setErrorMsg(null);
  }, [authModalMode]);

  if (!authModalOpen) {
    return null;
  }

  const isSignup = authModalMode === 'signup';

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMsg('Please fill in all fields.');
      return;
    }

    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const result = isSignup
        ? await signUp(trimmedEmail, password, displayName, role)
        : await signIn(trimmedEmail, password);

      if (!result.ok) {
        setErrorMsg(result.error || 'Authentication failed. Please try again.');
      } else {
        setPassword('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[200] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          closeAuthModal();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="relative rounded-none bg-white border border-bbc-border w-full max-w-[420px] p-8 md:p-10 text-bbc-black shadow-2xl"
      >
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Close modal"
          className="rounded-none absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-bbc-muted hover:text-bbc-black transition-colors"
        >
          <i className="fa-solid fa-xmark text-lg" aria-hidden="true" />
        </button>

        {/* Mode Tabs */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="flex border-b border-bbc-border mb-6"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isSignup}
            onClick={() => setAuthMode('login')}
            className={`rounded-none flex-1 pb-3 text-xs font-bold uppercase tracking-widest border-b-2 transition-colors ${
              !isSignup
                ? 'border-bbc-black text-bbc-black'
                : 'border-transparent text-bbc-muted hover:text-bbc-black'
            }`}
          >
            Log in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isSignup}
            onClick={() => setAuthMode('signup')}
            className={`rounded-none flex-1 pb-3 text-xs font-bold uppercase tracking-widest border-b-2 transition-colors ${
              isSignup
                ? 'border-bbc-black text-bbc-black'
                : 'border-transparent text-bbc-muted hover:text-bbc-black'
            }`}
          >
            Sign up
          </button>
        </div>

        <h2 id="auth-modal-title" className="font-serif text-2xl font-bold text-bbc-black mb-1">
          {isSignup ? 'Create account' : 'Log in'}
        </h2>
        <p className="text-xs text-bbc-muted mb-6">
          {isSignup ? (
            <>
              Already have one?{' '}
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className="rounded-none font-semibold text-bbc-black underline hover:text-bbc-accentDark"
              >
                Log in
              </button>
            </>
          ) : (
            <>
              New here?{' '}
              <button
                type="button"
                onClick={() => setAuthMode('signup')}
                className="rounded-none font-semibold text-bbc-black underline hover:text-bbc-accentDark"
              >
                Create an account
              </button>
            </>
          )}
        </p>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-none mb-4 border border-red-400 bg-red-50 text-red-800 px-3 py-2 text-xs font-medium"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {isSignup && (
            <>
              <div>
                <label
                  htmlFor="auth-display-name"
                  className="block text-[11px] font-bold uppercase tracking-widest text-bbc-black mb-1.5"
                >
                  Display name
                </label>
                <input
                  id="auth-display-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Display name"
                  className="rounded-none w-full border border-bbc-border bg-white px-3 py-2.5 text-sm text-bbc-black focus:outline-none focus:border-bbc-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-role"
                  className="block text-[11px] font-bold uppercase tracking-widest text-bbc-black mb-1.5"
                >
                  I am a…
                </label>
                <select
                  id="auth-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="rounded-none w-full border border-bbc-border bg-white px-3 py-2.5 text-sm text-bbc-black focus:outline-none focus:border-bbc-accent"
                >
                  <option value="customer">Customer / Media Buyer</option>
                  <option value="photographer">Wildlife Photographer / Contributor</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-[11px] font-bold uppercase tracking-widest text-bbc-black mb-1.5"
            >
              Email
            </label>
            <input
              ref={emailInputRef}
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="rounded-none w-full border border-bbc-border bg-white px-3 py-2.5 text-sm text-bbc-black focus:outline-none focus:border-bbc-accent"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-[11px] font-bold uppercase tracking-widest text-bbc-black mb-1.5"
            >
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="rounded-none w-full border border-bbc-border bg-white px-3 py-2.5 text-sm text-bbc-black focus:outline-none focus:border-bbc-accent"
            />
          </div>

          <div className="pt-2 flex items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-none flex-1 bg-bbc-accent text-bbc-black font-bold uppercase tracking-widest text-xs px-6 py-3 hover:bg-bbc-black hover:text-white transition-colors disabled:opacity-60"
            >
              {submitting ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}
            </button>
            <button
              type="button"
              onClick={closeAuthModal}
              className="rounded-none border border-bbc-border text-bbc-black font-bold uppercase tracking-widest text-xs px-4 py-3 hover:border-bbc-black transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AuthModal;
