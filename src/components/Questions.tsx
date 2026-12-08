import { useState } from 'react';
import { nid } from '../format';
import type { EditorProps, Question } from '../types';
import { AutoTextarea, ItemList, sectionFocus } from './editors';

export function Questions({ hub, edit, hold, release }: EditorProps) {
  const [hideResolved, setHideResolved] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const resolved = hub.questions.filter((question) => question.resolved).length;
  const visible = hideResolved ? hub.questions.filter((question) => !question.resolved) : hub.questions;

  function save(questions: Question[], immediate: boolean) {
    edit('questions', (current) => ({ ...current, questions }), immediate);
  }

  return (
    <div className="page">
      <p className="kicker">Production</p>
      <h1>Questions</h1>
      <p className="deck">Open questions stay on the list until you check them off. Risks from the design sheet sit underneath.</p>
      <div className="row-actions">
        <button type="button" className="btn" onClick={() => setHideResolved((current) => !current)} aria-pressed={hideResolved}>
          {hideResolved ? 'Show resolved' : 'Hide resolved'}
        </button>
        <span className="muted">{resolved} resolved · {hub.questions.length - resolved} open</span>
      </div>
      <div className="stack" {...sectionFocus('questions', hold, release)}>
        {visible.length === 0 && <p className="empty">No questions in this view.</p>}
        {visible.map((question) => (
          <div className={`row question ${question.resolved ? 'is-resolved' : ''}`} key={question.id}>
            <label className="checkline">
              <input
                type="checkbox"
                checked={question.resolved}
                aria-label={`Resolved: ${question.text || 'question'}`}
                onChange={(event) => save(hub.questions.map((item) => item.id === question.id ? { ...item, resolved: event.target.checked } : item), true)}
              />
              <span>Resolved</span>
            </label>
            <AutoTextarea
              rows={2}
              value={question.text}
              aria-label="Question"
              placeholder="What is still unresolved?"
              onChange={(event) => save(hub.questions.map((item) => item.id === question.id ? { ...item, text: event.target.value } : item), false)}
            />
            <div className="row-actions">
              <button
                type="button"
                className={confirmId === question.id ? 'danger' : ''}
                onClick={() => {
                  if (confirmId === question.id) {
                    save(hub.questions.filter((item) => item.id !== question.id), true);
                    return;
                  }
                  setConfirmId(question.id);
                  window.setTimeout(() => setConfirmId((current) => (current === question.id ? null : current)), 2500);
                }}
              >
                {confirmId === question.id ? 'Confirm' : 'Delete'}
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          className="btn"
          onClick={() => save([...hub.questions, { id: nid(), text: '', resolved: false }], true)}
        >
          Add a question
        </button>
      </div>
      <section className="panel" {...sectionFocus('risks', hold, release)}>
        <header className="panel-h">
          <div>
            <h2>Biggest risks</h2>
            <p className="lede">From the design sheet. These stay visible even when a question is checked off.</p>
          </div>
        </header>
        <ItemList
          items={hub.risks}
          placeholder="Add a risk"
          addLabel="Add a risk"
          onChange={(items, immediate) => edit('risks', (current) => ({ ...current, risks: items }), immediate)}
        />
      </section>
    </div>
  );
}
