import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';

export interface AuthState {
  session: Session | null;
  /** True when the signed-in person may create and edit recipes. */
  isAdmin: boolean;
  loading: boolean;
}

/*
 * Sign-in uses a 6-digit code sent by e-mail instead of a magic link: on the
 * iPhone a link would open Safari, whose storage is separate from the
 * home-screen app, so the app itself would stay signed out.
 */
export async function sendCode(email: string): Promise<void> {
  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
  if (error) throw error;
}

export async function verifyCode(email: string, token: string): Promise<void> {
  const { error } = await supabase.auth.verifyOtp({ email, token, type: 'email' });
  if (error) throw error;
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({ session: null, isAdmin: false, loading: true });

  useEffect(() => {
    let active = true;
    const check = async (session: Session | null) => {
      let isAdmin = false;
      if (session) {
        const { data } = await supabase.rpc('is_admin');
        isAdmin = data === true;
      }
      if (active) setState({ session, isAdmin, loading: false });
    };
    void supabase.auth.getSession().then(({ data }) => check(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      void check(session);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return state;
}
