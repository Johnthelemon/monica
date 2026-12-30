import { useState } from 'react';
import type { Difficulty, RecipeCategory } from '../data/types';
import { Icon } from '../components/Icon';
import { TrnTable } from '../components/TrnTable';
import { dietOf, problemsOf, type Draft } from '../lib/editor';
import { uploadPhoto } from '../lib/photos';
import { CATEGORY_LABELS, DIFFICULTY_LABELS, formatMinutes } from '../lib/recipe';

interface DetailsSheetProps {
  draft: Draft;
  /** Total time worked out from the steps. */
  computedMinutes: number;
  onChange: (draft: Draft) => void;
  onClose: () => void;
  onSave: () => Promise<void>;
  onDelete?: () => Promise<void>;
  onDiscard: () => void;
}

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];

/** Table preview, then name, photos, category, servings, difficulty and time – then save. */
export function DetailsSheet({ draft, computedMinutes, onChange, onClose, onSave, onDelete, onDiscard }: DetailsSheetProps) {
  const [uploading, setUploading] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const problems = problemsOf(draft);
  const diet = dietOf(draft.graph);
  const connected = draft.graph.edges.length > 0;

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => onChange({ ...draft, [key]: value });

  const toggleCategory = (c: RecipeCategory) =>
    set('categories', draft.categories.includes(c) ? draft.categories.filter((x) => x !== c) : [...draft.categories, c]);

  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    setError(null);
    setUploading((n) => n + files.length);
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      try {
        urls.push(await uploadPhoto(file));
      } catch {
        setError('Ein Foto konnte nicht hochgeladen werden. Bist du online und angemeldet?');
      } finally {
        setUploading((n) => n - 1);
      }
    }
    if (urls.length) onChange({ ...draft, photos: [...draft.photos, ...urls] });
  };

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      await onSave();
    } catch {
      setError('Speichern hat nicht geklappt. Bist du online und als Autor angemeldet?');
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!onDelete || !window.confirm(`„${draft.title || 'Dieses Rezept'}“ wirklich löschen? Das lässt sich nicht rückgängig machen.`)) return;
    setBusy(true);
    try {
      await onDelete();
    } catch {
      setError('Löschen hat nicht geklappt.');
      setBusy(false);
    }
  };

  return (
    <div className="details">
      <div className="details-body">
        <h2 className="details-title">Fast fertig</h2>

        <section className="details-preview" aria-label="Vorschau der Tabelle">
          {connected ? (
            <TrnTable graph={draft.graph} factor={1} allergies={[]} />
          ) : (
            <p className="details-hint">Sobald Zutaten mit dem fertigen Gericht verbunden sind, erscheint hier die Tabelle.</p>
          )}
        </section>

        <label className="field">
          <span>Name</span>
          <input value={draft.title} placeholder="z. B. Omas Gulasch" onChange={(e) => set('title', e.target.value)} />
        </label>

        <div className="field">
          <span>Fotos</span>
          <div className="details-photos">
            {draft.photos.map((url) => (
              <span key={url} className="details-photo">
                <img src={url} alt="" />
                <button aria-label="Foto entfernen" onClick={() => set('photos', draft.photos.filter((p) => p !== url))}>
                  <Icon name="close" size={14} strokeWidth={2.6} />
                </button>
              </span>
            ))}
            {Array.from({ length: uploading }, (_, i) => (
              <span key={`u${i}`} className="details-photo is-uploading" aria-label="Foto wird hochgeladen" />
            ))}
            <label className="details-photo-add">
              <Icon name="camera" size={24} />
              <span>Foto</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  void addPhotos(e.target.files);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
          {draft.photos.length > 1 && <small className="details-hint">Das erste Foto erscheint in der Liste.</small>}
        </div>

        <div className="field">
          <span>Kategorie</span>
          <div className="details-chips">
            {(Object.keys(CATEGORY_LABELS) as RecipeCategory[]).map((c) => (
              <button key={c} className="chip" aria-pressed={draft.categories.includes(c)} onClick={() => toggleCategory(c)}>
                {CATEGORY_LABELS[c]}
              </button>
            ))}
          </div>
        </div>

        <div className="details-row">
          <div className="field">
            <span>Portionen</span>
            <div className="stepper stepper-light">
              <button aria-label="Weniger" disabled={draft.servings <= 1} onClick={() => set('servings', draft.servings - 1)}>
                <Icon name="minus" size={20} strokeWidth={2.2} />
              </button>
              <span>{draft.servings}</span>
              <button aria-label="Mehr" onClick={() => set('servings', Math.min(50, draft.servings + 1))}>
                <Icon name="plus" size={20} strokeWidth={2.2} />
              </button>
            </div>
          </div>
          <label className="field">
            <span>Zeit gesamt</span>
            <span className="details-suffix-input">
              <input
                inputMode="numeric"
                value={draft.timeMinutes || ''}
                placeholder="0"
                onChange={(e) => onChange({ ...draft, timeManual: true, timeMinutes: Math.max(0, parseInt(e.target.value, 10) || 0) })}
              />
              <span>min</span>
            </span>
          </label>
        </div>
        {draft.timeManual && computedMinutes > 0 && computedMinutes !== draft.timeMinutes ? (
          <button className="link-button" onClick={() => onChange({ ...draft, timeManual: false, timeMinutes: computedMinutes })}>
            Laut Schritten: {formatMinutes(computedMinutes)} – übernehmen
          </button>
        ) : (
          !draft.timeManual && (
            <small className="details-hint">Aus den Schritten berechnet. Vorbereitung wie Schneiden zählt nicht mit – rechne sie gern dazu.</small>
          )
        )}

        <div className="field">
          <span>Niveau</span>
          <div className="details-levels" role="radiogroup" aria-label="Niveau">
            {DIFFICULTIES.map((d) => (
              <button key={d} role="radio" aria-checked={draft.difficulty === d} className={`level level-${d}`} onClick={() => set('difficulty', d)}>
                {DIFFICULTY_LABELS[d]}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <span>Ernährung</span>
          <div className="details-chips">
            <button
              className="chip"
              aria-pressed={draft.vegetarian}
              onClick={() => onChange({ ...draft, dietManual: true, vegetarian: !draft.vegetarian, vegan: draft.vegetarian ? false : draft.vegan })}
            >
              Vegetarisch
            </button>
            <button
              className="chip"
              aria-pressed={draft.vegan}
              onClick={() => onChange({ ...draft, dietManual: true, vegan: !draft.vegan, vegetarian: draft.vegan ? draft.vegetarian : true })}
            >
              Vegan
            </button>
            <button className="chip" aria-pressed={draft.original ?? false} onClick={() => set('original', !draft.original)}>
              Omas Original
            </button>
          </div>
          {(diet.vegetarian !== draft.vegetarian || diet.vegan !== draft.vegan) && (
            <button className="link-button" onClick={() => onChange({ ...draft, ...diet, dietManual: false })}>
              Laut Zutaten: {diet.vegan ? 'vegan' : diet.vegetarian ? 'vegetarisch' : 'mit Fleisch oder Fisch'} – übernehmen
            </button>
          )}
        </div>

        <label className="field">
          <span>Quelle (optional)</span>
          <input value={draft.source ?? ''} placeholder="Link oder Kochbuch" onChange={(e) => set('source', e.target.value || undefined)} />
        </label>

        {problems.messages.length > 0 && (
          <ul className="details-problems">
            {problems.messages.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        )}
        {error && <p className="details-error">{error}</p>}

        <div className="details-more">
          <button className="link-button" disabled={busy} onClick={onDiscard}>
            {draft.id ? 'Änderungen verwerfen' : 'Entwurf verwerfen'}
          </button>
          {onDelete && (
            <button className="details-delete" disabled={busy} onClick={() => void remove()}>
              Rezept löschen
            </button>
          )}
        </div>
      </div>

      <div className="details-bar">
        <button className="details-back" onClick={onClose}>
          <Icon name="back" size={20} strokeWidth={2.2} /> Editor
        </button>
        <button className="btn-primary" disabled={busy || uploading > 0 || problems.messages.length > 0} onClick={() => void save()}>
          {busy ? 'Speichert …' : draft.id ? 'Änderungen speichern' : 'Rezept speichern'}
        </button>
      </div>
    </div>
  );
}
