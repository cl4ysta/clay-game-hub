import { useState } from 'react';
import { nid, prettyDate, today } from '../format';
import type { EditorProps, Idea, TierName } from '../types';
import { AutoTextarea, sectionFocus } from './editors';

const TIERS: { id: TierName; label: string }[] = [
  { id: 'need', label: 'To Need' },
  { id: 'love', label: 'To Love' },
  { id: 'dream', label: 'To Dream' },
];

export function Ideas({ hub, edit, hold, release }: EditorProps) {
  const [confirmId, setConfirmId] = useState<string | null>(null);

  function update(next: Idea[], immediate: boolean) {
    edit('ideas', (current) => ({ ...current, ideas: next }), immediate);
  }

  function promote(idea: Idea, tier: TierName) {
    const text = idea.text.trim();
    if (!text) return;
    edit('features', (current) => {
      const features = {
        need: current.features.need.filter((item) => item.text.trim() !== text),
        love: current.features.love.filter((item) => item.text.trim() !== text),
        dream: current.features.dream.filter((item) => item.text.trim() !== text),
      };
      features[tier] = [...features[tier], { id: nid(), text }];
      return { ...current, features };
    }, true);
    update(hub.ideas.map((item) => (item.id === idea.id ? { ...item, promotedTier: tier } : item)), true);
  }

  return (
    <div className="page" {...sectionFocus('ideas', hold, release)}>
      <p className="kicker">Game</p>
      <h1>Ideas</h1>
      <p className="deck">A backlog. Tag an idea, then promote it into Need, Love, or Dream when it earns a place.</p>
      {hub.ideas.length === 0 && <p className="empty">No ideas waiting.</p>}
      <div className="stack">
        {hub.ideas.map((idea) => (
          <article className="panel idea" key={idea.id}>
            <AutoTextarea
              rows={2}
              value={idea.text}
              aria-label="Idea"
              placeholder="What's the idea?"
              onChange={(event) => update(hub.ideas.map((item) => item.id === idea.id ? { ...item, text: event.target.value } : item), false)}
            />
            <div className="tags">
              {idea.tags.map((tag) => (
                <button
                  type="button"
                  className="pill"
                  key={tag}
                  aria-label={`Remove tag ${tag}`}
                  onClick={() => update(hub.ideas.map((item) => item.id === idea.id ? { ...item, tags: item.tags.filter((entry) => entry !== tag) } : item), true)}
                >
                  {tag} <span aria-hidden="true">×</span>
                </button>
              ))}
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  const data = new FormData(event.currentTarget);
                  const tag = String(data.get('tag') || '').trim();
                  if (!tag || idea.tags.some((entry) => entry.toLowerCase() === tag.toLowerCase()) || idea.tags.length >= 8) return;
                  update(hub.ideas.map((item) => item.id === idea.id ? { ...item, tags: [...item.tags, tag] } : item), true);
                  event.currentTarget.reset();
                }}
              >
                <input name="tag" aria-label="Add a tag" placeholder="Add a tag" maxLength={24} />
              </form>
            </div>
            <div className="row-actions idea-actions">
              <span className="muted">Promote</span>
              {TIERS.map((tier) => (
                <button
                  type="button"
                  key={tier.id}
                  className={idea.promotedTier === tier.id ? 'btn primary' : 'btn'}
                  aria-pressed={idea.promotedTier === tier.id}
                  disabled={!idea.text.trim()}
                  onClick={() => promote(idea, tier.id)}
                >
                  {tier.label}
                </button>
              ))}
              <button
                type="button"
                className={confirmId === idea.id ? 'danger' : ''}
                onClick={() => {
                  if (confirmId === idea.id) {
                    update(hub.ideas.filter((item) => item.id !== idea.id), true);
                    setConfirmId(null);
                    return;
                  }
                  setConfirmId(idea.id);
                  window.setTimeout(() => setConfirmId((current) => (current === idea.id ? null : current)), 2500);
                }}
              >
                {confirmId === idea.id ? 'Confirm' : 'Delete'}
              </button>
            </div>
            <p className="muted">
              {idea.createdAt ? `Added ${prettyDate(idea.createdAt)}` : 'Undated'}
              {idea.promotedTier ? ` · In ${idea.promotedTier === 'need' ? 'Need' : idea.promotedTier === 'love' ? 'Love' : 'Dream'}` : ''}
            </p>
          </article>
        ))}
      </div>
      <button
        type="button"
        className="btn"
        onClick={() => update([...hub.ideas, { id: nid(), text: '', tags: [], promotedTier: null, createdAt: today() }], true)}
      >
        Add an idea
      </button>
    </div>
  );
}
