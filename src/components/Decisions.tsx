import { useEffect, useState } from 'react';
import { nid, prettyDate, sortDecisions, today } from '../format';
import type { Decision, EditorProps } from '../types';
import { sectionFocus } from './editors';

function DecisionText({ value, onCommit }: { value: string; onCommit: (text: string) => void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => {
    setDraft(value);
  }, [value]);
  return (
    <input
      value={draft}
      aria-label="Decision"
      onChange={(event) => {
        setDraft(event.target.value);
        if (event.target.value.trim()) onCommit(event.target.value);
      }}
      onBlur={() => {
        if (!draft.trim()) setDraft(value);
        else onCommit(draft.trim());
      }}
    />
  );
}

export function Decisions({ hub, edit, hold, release }: EditorProps) {
  const [draft, setDraft] = useState({ date: today(), status: 'chosen' as Decision['status'], text: '', reason: '' });
  const [formError, setFormError] = useState('');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const shown = sortDecisions(hub.decisions);

  function save(decisions: Decision[], immediate: boolean) {
    edit('decisions', (current) => ({ ...current, decisions }), immediate);
  }

  function patch(id: string, partial: Partial<Decision>, immediate: boolean) {
    save(hub.decisions.map((item) => (item.id === id ? { ...item, ...partial } : item)), immediate);
  }

  return (
    <div className="page" {...sectionFocus('decisions', hold, release)}>
      <p className="kicker">Production</p>
      <h1>Decisions</h1>
      <p className="deck">Every direction chosen or killed. Newest dates stay at the top. Same-day entries keep the latest one first.</p>

      <form
        className="panel decision-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (!draft.text.trim()) {
            setFormError('Write the decision first.');
            return;
          }
          save([{
            id: nid(),
            date: draft.date,
            status: draft.status,
            text: draft.text.trim(),
            reason: draft.reason.trim(),
            seq: Date.now(),
          }, ...hub.decisions], true);
          setDraft({ date: today(), status: draft.status, text: '', reason: '' });
          setFormError('');
        }}
      >
        <div className="phase-top">
          <label className="field">
            <span>Date</span>
            <input type="date" value={draft.date} onChange={(event) => setDraft({ ...draft, date: event.target.value })} required />
          </label>
          <label className="field">
            <span>Status</span>
            <select value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value as Decision['status'] })}>
              <option value="chosen">Chosen</option>
              <option value="killed">Killed</option>
            </select>
          </label>
        </div>
        <label className="field">
          <span>Decision</span>
          <input
            value={draft.text}
            placeholder="What did we decide?"
            onChange={(event) => setDraft({ ...draft, text: event.target.value })}
          />
        </label>
        <label className="field">
          <span>Reason</span>
          <textarea
            rows={2}
            value={draft.reason}
            placeholder="Why?"
            onChange={(event) => setDraft({ ...draft, reason: event.target.value })}
          />
        </label>
        {formError && <p className="form-error">{formError}</p>}
        <button type="submit" className="btn primary">Add decision</button>
      </form>

      <div className="stack">
        {shown.map((decision) => (
          <article className="panel decision" key={decision.id}>
            <div className="phase-top">
              <span className={decision.status === 'chosen' ? 'pill accent' : 'pill'}>
                {decision.status === 'chosen' ? 'Chosen' : 'Killed'}
              </span>
              <input
                type="date"
                aria-label={`Date for ${decision.text}`}
                value={decision.date}
                onChange={(event) => patch(decision.id, { date: event.target.value }, true)}
              />
              <select
                aria-label={`Status for ${decision.text}`}
                value={decision.status}
                onChange={(event) => patch(decision.id, { status: event.target.value as Decision['status'] }, true)}
              >
                <option value="chosen">Chosen</option>
                <option value="killed">Killed</option>
              </select>
            </div>
            <DecisionText
              value={decision.text}
              onCommit={(text) => patch(decision.id, { text }, false)}
            />
            <textarea
              rows={2}
              value={decision.reason}
              aria-label="Reason"
              placeholder="Why?"
              onChange={(event) => patch(decision.id, { reason: event.target.value }, false)}
            />
            <div className="row-actions">
              <span className="muted">{prettyDate(decision.date)}</span>
              <button
                type="button"
                className={confirmId === decision.id ? 'danger' : ''}
                onClick={() => {
                  if (confirmId === decision.id) {
                    save(hub.decisions.filter((item) => item.id !== decision.id), true);
                    return;
                  }
                  setConfirmId(decision.id);
                  window.setTimeout(() => setConfirmId((current) => (current === decision.id ? null : current)), 2500);
                }}
              >
                {confirmId === decision.id ? 'Confirm' : 'Delete'}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
