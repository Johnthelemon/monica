import { ALLERGEN_LABELS } from '../data/foods';
import type { Allergen } from '../data/types';
import { Icon } from '../components/Icon';
import { setProfile, useProfile } from '../lib/profile';
import { goBack } from '../lib/router';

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
    </section>
  );
}
