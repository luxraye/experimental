import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export const SUPABASE_CONFIGURED = Boolean(
  import.meta.env["VITE_SUPABASE_URL"] && import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"],
);

type SessionContextValue = {
  session: Session | null;
  userId: string | null;
  loading: boolean;
  error: string;
  refreshSession: () => Promise<void>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(SUPABASE_CONFIGURED);
  const [error, setError] = useState("");
  const eventVersion = useRef(0);
  const currentUserId = useRef<string | null>(null);

  const updateSession = useCallback(
    (nextSession: Session | null) => {
      const nextUserId = nextSession?.user.id ?? null;
      if (currentUserId.current !== nextUserId) {
        queryClient.removeQueries({ queryKey: ["dashboard-role"] });
        currentUserId.current = nextUserId;
      }
      setSession(nextSession);
      setError("");
      setLoading(false);
    },
    [queryClient],
  );

  useEffect(() => {
    if (!SUPABASE_CONFIGURED) return;
    let active = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      eventVersion.current += 1;
      updateSession(nextSession);
    });
    const initialVersion = eventVersion.current;

    void supabase.auth
      .getSession()
      .then(({ data, error: sessionError }) => {
        if (!active || eventVersion.current !== initialVersion) return;
        if (sessionError) throw sessionError;
        updateSession(data.session);
      })
      .catch((cause: unknown) => {
        if (!active || eventVersion.current !== initialVersion) return;
        setError(cause instanceof Error ? cause.message : "Could not read the sign-in session.");
      })
      .finally(() => {
        if (active && eventVersion.current === initialVersion) setLoading(false);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [updateSession]);

  const refreshSession = useCallback(async () => {
    if (!SUPABASE_CONFIGURED) return;
    const requestVersion = eventVersion.current;
    setLoading(true);
    setError("");
    try {
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (eventVersion.current === requestVersion) updateSession(data.session);
    } catch (cause) {
      if (eventVersion.current === requestVersion) {
        setError(cause instanceof Error ? cause.message : "Could not read the sign-in session.");
      }
    } finally {
      if (eventVersion.current === requestVersion) setLoading(false);
    }
  }, [updateSession]);

  const signOut = useCallback(async () => {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) throw signOutError;
  }, []);

  const value = useMemo(
    () => ({
      session,
      userId: session?.user.id ?? null,
      loading,
      error,
      refreshSession,
      signOut,
    }),
    [error, loading, refreshSession, session, signOut],
  );

  return createElement(SessionContext.Provider, { value }, children);
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error("useSession must be used within SessionProvider.");
  return context;
}
