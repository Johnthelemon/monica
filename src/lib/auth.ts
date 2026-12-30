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
 * Sign-in uses e-mail + password, not a magic link: on the iPhone a link would
 * open Safari, whose storage is separate from the home-screen app, and the
 * free Supabase plan does not allow editing the mail template to send a code.
 * The author's account is created by hand in the Supabase dashboard.
 */
export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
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
