import { useQueryClient } from '@tanstack/react-query';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { setUnauthorizedHandler } from '../../lib/api-client';
import { login } from './api';
import { AuthContext, type AuthContextValue } from './auth-context';
import { clearSession, loadSession, saveSession } from './session-storage';
import type { Session } from './types';

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(loadSession);

  const signOut = useCallback(() => {
    clearSession();
    // Never keep one hospital's cached data around for the next login.
    queryClient.clear();
    setSession(null);
  }, [queryClient]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const { accessToken, user } = await login(email, password);
      const next = { accessToken, user };
      queryClient.clear();
      saveSession(next);
      setSession(next);
    },
    [queryClient],
  );

  // An expired or revoked token on any request signs the user out.
  useEffect(() => {
    setUnauthorizedHandler(signOut);
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  const value = useMemo<AuthContextValue>(
    () => ({ session, signIn, signOut }),
    [session, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
