import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase, authHelpers } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: string;
  organization_id: string;
  organization_name?: string;
}

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  setUser: (user: User | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      profile: null,
      isLoading: false,
      error: null,

      initialize: async () => {
        set({ isLoading: true });
        try {
          const session = await authHelpers.getSession();
          if (session?.user) {
            set({ user: session.user });
            // Fetch user profile from backend
            // This will be implemented when backend is ready
          } else {
            set({ user: null, profile: null });
          }
        } catch (error) {
          console.error('Auth initialization error:', error);
          set({ error: 'Failed to initialize authentication' });
        } finally {
          set({ isLoading: false });
        }
      },

      signIn: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const { user } = await authHelpers.signIn(email, password);
          set({ user });
          // Fetch user profile from backend
          // This will be implemented when backend is ready
        } catch (error: any) {
          set({ error: error.message || 'Failed to sign in' });
          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      signOut: async () => {
        set({ isLoading: true });
        try {
          await authHelpers.signOut();
          set({ user: null, profile: null });
        } catch (error: any) {
          set({ error: error.message || 'Failed to sign out' });
          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      setUser: (user) => set({ user }),
      setProfile: (profile) => set({ profile }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, profile: state.profile }),
    }
  )
);

// Initialize auth state on app load
authHelpers.onAuthStateChange((event, session) => {
  const { setUser } = useAuthStore.getState();
  setUser(session?.user || null);
});
