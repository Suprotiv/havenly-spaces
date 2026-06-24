"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  clearStoredSession,
  loadStoredSession,
  persistSession,
  type HavenlyAuthSession,
} from "@/lib/auth/session";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type SeekerAuthState = {
  session: HavenlyAuthSession | null;
  loading: boolean;
  setSession: (s: HavenlyAuthSession | null) => void;
  signOut: () => void;
};

const SeekerAuthContext = createContext<SeekerAuthState>({
  session: null,
  loading: true,
  setSession: () => {},
  signOut: () => {},
});

export function SeekerAuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSessionState] = useState<HavenlyAuthSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSessionState(loadStoredSession());
    setLoading(false);
  }, []);

  const setSession = useCallback((s: HavenlyAuthSession | null) => {
    if (s) persistSession(s);
    else clearStoredSession();
    setSessionState(s);
  }, []);

  const signOut = useCallback(() => {
    clearStoredSession();
    setSessionState(null);
    try {
      void getSupabaseBrowserClient().auth.signOut();
    } catch {
      // Local session is still cleared when browser Supabase is not configured.
    }
  }, []);

  const value = useMemo(
    () => ({ session, loading, setSession, signOut }),
    [session, loading, setSession, signOut],
  );

  return <SeekerAuthContext.Provider value={value}>{children}</SeekerAuthContext.Provider>;
}

export function useSeekerSession() {
  return useContext(SeekerAuthContext);
}
