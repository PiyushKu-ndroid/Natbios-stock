import type { Session, Subscription, User } from '@supabase/supabase-js';
import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { UserProfile, UserRole } from '../types/database';
import { useToastStore } from './useToastStore';

export type AuthModalMode = 'login' | 'signup';

interface AuthActionResult {
  ok: boolean;
  error?: string;
}

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  session: Session | null;
  loading: boolean;
  initialized: boolean;
  authModalOpen: boolean;
  authModalMode: AuthModalMode;
  initAuth: () => Promise<void>;
  openAuthModal: (mode?: AuthModalMode) => void;
  closeAuthModal: () => void;
  setAuthMode: (mode: AuthModalMode) => void;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  signUp: (
    email: string,
    password: string,
    displayName: string,
    role: UserRole
  ) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
}

let authSubscription: Subscription | null = null;
let initPromise: Promise<void> | null = null;

function fallbackProfileFromUser(user: User): UserProfile {
  const metaRole = user.user_metadata?.role;
  const role: UserRole = metaRole === 'photographer' ? 'photographer' : 'customer';
  const displayName =
    typeof user.user_metadata?.display_name === 'string' && user.user_metadata.display_name.trim()
      ? user.user_metadata.display_name.trim()
      : user.email?.split('@')[0] ?? null;

  return {
    id: user.id,
    display_name: displayName,
    avatar_url:
      typeof user.user_metadata?.avatar_url === 'string' ? user.user_metadata.avatar_url : null,
    role,
  };
}

async function fetchProfileSafely(user: User): Promise<UserProfile> {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, display_name, avatar_url, role')
      .eq('id', user.id)
      .maybeSingle();

    if (error || !data) {
      return fallbackProfileFromUser(user);
    }

    const row = data as Partial<UserProfile>;
    const fallback = fallbackProfileFromUser(user);
    return {
      id: row.id ?? user.id,
      display_name: row.display_name ?? fallback.display_name,
      avatar_url: row.avatar_url ?? fallback.avatar_url,
      role: row.role === 'photographer' || row.role === 'customer' ? row.role : fallback.role,
    };
  } catch {
    return fallbackProfileFromUser(user);
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  session: null,
  loading: true,
  initialized: false,
  authModalOpen: false,
  authModalMode: 'login',

  initAuth: async () => {
    if (initPromise) {
      return initPromise;
    }

    initPromise = (async () => {
      set({ loading: true });

      if (!authSubscription) {
        const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
          const nextUser = nextSession?.user ?? null;
          set({
            session: nextSession,
            user: nextUser,
            profile: nextUser ? fallbackProfileFromUser(nextUser) : null,
          });

          if (nextUser) {
            queueMicrotask(() => {
              void fetchProfileSafely(nextUser).then((resolvedProfile) => {
                set((state) =>
                  state.user?.id === nextUser.id ? { profile: resolvedProfile } : {}
                );
              });
            });
          }
        });
        authSubscription = data.subscription;
      }

      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        const currentUser = session?.user ?? null;
        let profile: UserProfile | null = null;
        if (currentUser) {
          profile = await fetchProfileSafely(currentUser);
        }

        set({
          session: session ?? null,
          user: currentUser,
          profile,
          loading: false,
          initialized: true,
        });
      } catch {
        set({
          session: null,
          user: null,
          profile: null,
          loading: false,
          initialized: true,
        });
      }
    })();

    return initPromise;
  },

  openAuthModal: (mode = 'login') => {
    set({ authModalOpen: true, authModalMode: mode });
  },

  closeAuthModal: () => {
    set({ authModalOpen: false });
  },

  setAuthMode: (mode) => {
    set({ authModalMode: mode });
  },

  signIn: async (email, password) => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      return { ok: false, error: 'Please fill in all fields.' };
    }
    if (password.length < 8) {
      return { ok: false, error: 'Password must be at least 8 characters.' };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    const signedInUser = data.user ?? null;
    const resolvedProfile = signedInUser ? await fetchProfileSafely(signedInUser) : null;

    set({
      session: data.session ?? null,
      user: signedInUser,
      profile: resolvedProfile,
      authModalOpen: false,
      loading: false,
      initialized: true,
    });

    useToastStore.getState().showToast('Welcome back!', 'success');
    return { ok: true };
  },

  signUp: async (email, password, displayName, role) => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      return { ok: false, error: 'Please fill in all fields.' };
    }
    if (password.length < 8) {
      return { ok: false, error: 'Password must be at least 8 characters.' };
    }

    const cleanDisplayName = displayName.trim() || trimmedEmail.split('@')[0] || 'Member';
    const safeRole: UserRole = role === 'photographer' ? 'photographer' : 'customer';

    const { data, error } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        data: {
          display_name: cleanDisplayName,
          role: safeRole,
        },
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    if (data.session && data.user) {
      const resolvedProfile = await fetchProfileSafely(data.user);
      set({
        session: data.session,
        user: data.user,
        profile: resolvedProfile,
        authModalOpen: false,
        loading: false,
        initialized: true,
      });
    } else {
      set({ authModalOpen: false });
    }

    useToastStore.getState().showToast('Check your email to confirm your account!', 'success');
    return { ok: true };
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({
      user: null,
      profile: null,
      session: null,
    });
    useToastStore.getState().showToast('You have been signed out.', 'info');
  },
}));
