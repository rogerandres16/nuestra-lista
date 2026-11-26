import type { Session } from '@supabase/supabase-js';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { Profile, Space } from '@/lib/database.types';
import { supabase } from '@/lib/supabase';

type AuthState = {
  /** true mientras se recupera la sesión guardada o se cargan perfil y espacio. */
  loading: boolean;
  session: Session | null;
  userId: string | null;
  profile: Profile | null;
  space: Space | null;
  /** La otra persona del espacio (null si todavía no se ha unido). */
  partner: Profile | null;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

async function fetchContext(userId: string) {
  const { data: profile, error: pErr } = await supabase.from('profiles').select('*').eq('id', userId).single();
  if (pErr) throw pErr;

  const { data: memberships, error: mErr } = await supabase
    .from('space_members')
    .select('space_id')
    .eq('user_id', userId)
    .limit(1);
  if (mErr) throw mErr;
  const spaceId = memberships?.[0]?.space_id;
  if (!spaceId) return { profile, space: null, partner: null };

  const [{ data: space, error: sErr }, { data: members, error: memErr }] = await Promise.all([
    supabase.from('spaces').select('*').eq('id', spaceId).single(),
    supabase.from('space_members').select('user_id, profiles(*)').eq('space_id', spaceId),
  ]);
  if (sErr) throw sErr;
  if (memErr) throw memErr;
  const partner = members?.find((m) => m.user_id !== userId)?.profiles ?? null;
  return { profile, space, partner };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [restoring, setRestoring] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setRestoring(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (!s) queryClient.clear();
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient]);

  const userId = session?.user.id ?? null;
  const ctx = useQuery({
    queryKey: ['context', userId],
    queryFn: () => fetchContext(userId!),
    enabled: !!userId,
  });

  const value = useMemo<AuthState>(
    () => ({
      loading: restoring || (!!userId && ctx.isPending),
      session,
      userId,
      profile: ctx.data?.profile ?? null,
      space: ctx.data?.space ?? null,
      partner: ctx.data?.partner ?? null,
      refresh: async () => {
        await ctx.refetch();
      },
      signOut: async () => {
        await supabase.auth.signOut();
      },
    }),
    [restoring, session, userId, ctx],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const v = useContext(AuthContext);
  if (!v) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return v;
}

/** Para pantallas que solo existen con sesión y espacio (las rutas protegidas lo garantizan). */
export function useSession() {
  const a = useAuth();
  if (!a.userId || !a.space || !a.profile) throw new Error('Sesión o espacio no disponibles');
  return { ...a, userId: a.userId, space: a.space, profile: a.profile };
}
