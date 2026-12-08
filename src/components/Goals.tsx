import { useState } from 'react';
import { nid } from '../format';
import type { EditorProps, Goal, GoalStatus } from '../types';
import { AutoTextarea, sectionFocus } from './editors';

const OPTIONS: { id: GoalStatus; label: string }[] = [
  { id: 'not_started', label: 'Not started' },
  { id: 'in_progress', label: 'In progress' },
  { id: 'done', label: 'Done' },
];

export function Goals({ hub, edit, hold, release }: EditorProps) {
  const [confirmId, setConfirmId] = useState<string | null>(null);

  function update(goals: Goal[], immediate: boolean) {
    edit('goals', (current) => ({ ...current, goals }), immediate);
  }

  return (
    <div className="page" {...sectionFocus('goals', hold, release)}>
      <p className="kicker">Game</p>
      <h1>Goals</h1>
      <p className="deck">What this project is trying to finish. Mark each one not started, in progress, or done.</p>
      <div className="stack">
        {hub.goals.length === 0 && <p className="empty">No goals yet.</p>}
        {hub.goals.map((goal, index) => (
          <div className="row goal" data-status={goal.status} key={goal.id}>
            <AutoTextarea
              rows={1}
              value={goal.text}
              aria-label={`Goal ${index + 1}`}
              placeholder="Name the goal"
              onChange={(event) => update(hub.goals.map((item) => item.id === goal.id ? { ...item, text: event.target.value } : item), false)}
            />
            <div className="row-actions">
              <select
                aria-label={`Status for goal ${index + 1}`}
                value={goal.status}
                onChange={(event) => update(hub.goals.map((item) => item.id === goal.id ? { ...item, status: event.target.value as GoalStatus } : item), true)}
              >
                {OPTIONS.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
              </select>
              <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move up">Up</button>
              <button type="button" onClick={() => move(index, 1)} disabled={index === hub.goals.length - 1} aria-label="Move down">Down</button>
              <button
                type="button"
                className={confirmId === goal.id ? 'danger' : ''}
                onClick={() => {
                  if (confirmId === goal.id) {
                    update(hub.goals.filter((item) => item.id !== goal.id), true);
                    return;
                  }
                  setConfirmId(goal.id);
                  window.setTimeout(() => setConfirmId((current) => (current === goal.id ? null : current)), 2500);
                }}
              >
                {confirmId === goal.id ? 'Confirm' : 'Delete'}
              </button>
            </div>
          </div>
        ))}
      </div>
      <button type="button" className="btn" onClick={() => update([...hub.goals, { id: nid(), text: '', status: 'not_started' }], true)}>
        Add a goal
      </button>
    </div>
  );

  function move(index: number, direction: number) {
    const next = hub.goals.slice();
    const [row] = next.splice(index, 1);
    next.splice(index + direction, 0, row);
    update(next, true);
  }
}
