import type { Session } from '@supabase/supabase-js';
import { createStore } from './store';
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

// Remembers the admin flag so the "+" button shows up offline and without a flash.
const lastAdmin = createStore<boolean>(false, 'monica.isAdmin.v1');
const state = createStore<AuthState>({ session: null, isAdmin: lastAdmin.get(), loading: true });

async function check(session: Session | null) {
  // Screenshot builds (`vite build --mode screens`) act as the author; removed from real builds.
  let isAdmin = import.meta.env.MODE === 'screens';
  if (session) {
    const { data, error } = await supabase.rpc('is_admin');
    isAdmin = error ? lastAdmin.get() : data === true;
  }
  lastAdmin.set(isAdmin);
  state.set({ session, isAdmin, loading: false });
}

let started = false;
function ensureStarted() {
  if (started) return;
  started = true;
  void supabase.auth.getSession().then(({ data }) => check(data.session));
  supabase.auth.onAuthStateChange((event, session) => {
    if (event !== 'INITIAL_SESSION') void check(session);
  });
}

export function useAuth(): AuthState {
  ensureStarted();
  return state.use();
}
