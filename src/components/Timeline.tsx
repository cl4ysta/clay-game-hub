import { useState } from 'react';
import { nid } from '../format';
import type { EditorProps, GoalStatus, Phase } from '../types';
import { sectionFocus } from './editors';

export function Timeline({ hub, edit, hold, release }: EditorProps) {
  const [confirmId, setConfirmId] = useState<string | null>(null);

  function update(items: Phase[], immediate: boolean) {
    edit('timeline', (current) => ({ ...current, timeline: { ...current.timeline, items } }), immediate);
  }

  function patch(id: string, partial: Partial<Phase>, immediate: boolean) {
    update(hub.timeline.items.map((item) => (item.id === id ? { ...item, ...partial } : item)), immediate);
  }

  function move(index: number, direction: number) {
    const next = hub.timeline.items.slice();
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    const [row] = next.splice(index, 1);
    next.splice(target, 0, row);
    update(next, true);
  }

  function add(kind: Phase['kind']) {
    update([...hub.timeline.items, {
      id: nid(),
      title: '',
      detail: '',
      targetDate: '',
      status: 'not_started',
      kind,
    }], true);
  }

  return (
    <div className="page" {...sectionFocus('timeline', hold, release)}>
      <p className="kicker">Production</p>
      <h1>Timeline</h1>
      <p className="deck">Phases follow the build order. Dates can stay blank until the engine is chosen. Demo release is the milestone at the end.</p>
      <label className="field">
        <span>Schedule note</span>
        <textarea
          rows={3}
          value={hub.timeline.note}
          aria-label="Schedule note"
          onChange={(event) => edit('timeline', (current) => ({
            ...current,
            timeline: { ...current.timeline, note: event.target.value },
          }), false)}
        />
      </label>
      <div className="stack">
        {hub.timeline.items.map((item, index) => (
          <article className="panel phase" data-status={item.status} key={item.id}>
            <div className="phase-top">
              <input
                value={item.title}
                aria-label={`Title ${index + 1}`}
                placeholder={item.kind === 'milestone' ? 'Milestone' : 'Phase'}
                onChange={(event) => patch(item.id, { title: event.target.value }, false)}
              />
              <select
                aria-label={`Kind ${index + 1}`}
                value={item.kind}
                onChange={(event) => patch(item.id, { kind: event.target.value as Phase['kind'] }, true)}
              >
                <option value="phase">Phase</option>
                <option value="milestone">Milestone</option>
              </select>
              <select
                aria-label={`Status ${index + 1}`}
                value={item.status}
                onChange={(event) => patch(item.id, { status: event.target.value as GoalStatus }, true)}
              >
                <option value="not_started">Not started</option>
                <option value="in_progress">In progress</option>
                <option value="done">Done</option>
              </select>
              <input
                type="date"
                aria-label={`Target date ${index + 1}`}
                value={item.targetDate}
                onChange={(event) => patch(item.id, { targetDate: event.target.value }, true)}
              />
            </div>
            <textarea
              rows={2}
              value={item.detail}
              aria-label={`Detail ${index + 1}`}
              placeholder="What done looks like"
              onChange={(event) => patch(item.id, { detail: event.target.value }, false)}
            />
            <div className="row-actions">
              <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move up">Up</button>
              <button type="button" onClick={() => move(index, 1)} disabled={index === hub.timeline.items.length - 1} aria-label="Move down">Down</button>
              <button
                type="button"
                className={confirmId === item.id ? 'danger' : ''}
                onClick={() => {
                  if (confirmId === item.id) {
                    update(hub.timeline.items.filter((entry) => entry.id !== item.id), true);
                    return;
                  }
                  setConfirmId(item.id);
                  window.setTimeout(() => setConfirmId((current) => (current === item.id ? null : current)), 2500);
                }}
              >
                {confirmId === item.id ? 'Confirm' : 'Delete'}
              </button>
            </div>
          </article>
        ))}
      </div>
      <div className="row-actions">
        <button type="button" className="btn" onClick={() => add('phase')}>Add a phase</button>
        <button type="button" className="btn" onClick={() => add('milestone')}>Add a milestone</button>
      </div>
    </div>
  );
}
