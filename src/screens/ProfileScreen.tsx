import { useState, type FormEvent } from 'react';
import { ALLERGEN_LABELS } from '../data/foods';
import type { Allergen } from '../data/types';
import { Icon } from '../components/Icon';
import { signIn, signOut, useAuth } from '../lib/auth';
import { setProfile, useProfile } from '../lib/profile';
import { goBack, href } from '../lib/router';

const ALLERGENS = Object.keys(ALLERGEN_LABELS) as Allergen[];

export function ProfileScreen() {
  const profile = useProfile();

  const toggle = (a: Allergen) => {
    const allergies = profile.allergies.includes(a)
      ? profile.allergies.filter((x) => x !== a)
      : [...profile.allergies, a];
    setProfile({ ...profile, allergies });
  };

  return (
    <section className="profile">
      <div className="profile-head">
        <button className="icon-button" aria-label="Zurück" onClick={() => goBack()}>
          <Icon name="back" size={22} strokeWidth={2} />
        </button>
        <h2>Dein Profil</h2>
      </div>
      <p className="profile-intro">
        Wähle deine Allergien. Rezepte, die so etwas enthalten, werden markiert, mit einer Alternative, wenn es eine gibt.
        Das bleibt nur auf diesem Gerät gespeichert.
      </p>
      <h3>Allergien</h3>
      <div className="allergen-grid">
        {ALLERGENS.map((a) => {
          const on = profile.allergies.includes(a);
          return (
            <button key={a} className="allergen-toggle" aria-pressed={on} onClick={() => toggle(a)}>
              <span className="allergen-check">{on && <Icon name="check" size={16} strokeWidth={2.6} />}</span>
              {ALLERGEN_LABELS[a]}
            </button>
          );
        })}
      </div>
      <p className="profile-note">Abneigungen (z. B. „mag keine Pilze“) kommen als Nächstes.</p>

      <AuthorLogin />
      <a className="profile-test-link" href={href({ name: 'screen-test' })}>
        Bildschirm-Test
      </a>
    </section>
  );
}

/** Sign-in for the recipe author (Julius) with e-mail and password. */
function AuthorLogin() {
  const auth = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (auth.loading) return null;

  if (auth.session) {
    return (
      <div className="author-box">
        <h3>Rezept-Autor</h3>
        <p>
          Angemeldet als <strong>{auth.session.user.email}</strong>
          {auth.isAdmin ? ' – du darfst Rezepte anlegen und bearbeiten.' : ' – aber ohne Schreibrechte.'}
        </p>
        <button className="btn-secondary" onClick={() => void signOut()}>
          Abmelden
        </button>
      </div>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      await signIn(email.trim(), password);
      setPassword('');
    } catch {
      setMessage('E-Mail oder Passwort stimmt nicht – oder du bist offline.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="author-box" onSubmit={submit}>
      <h3>Rezept-Autor</h3>
      <p>Nur für das Anlegen und Bearbeiten von Rezepten. Zum Kochen braucht niemand ein Konto.</p>
      <label className="field">
        <span>E-Mail</span>
        <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="field">
        <span>Passwort</span>
        <input
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      {message && <p className="author-message">{message}</p>}
      <button className="btn-primary" type="submit" disabled={busy}>
        Anmelden
      </button>
    </form>
  );
}
