import type { EditorProps, Wipes as WipeState } from '../types';
import { sectionFocus } from './editors';

const FIELDS: { key: keyof WipeState; label: string; hint: string; rows: number }[] = [
  { key: 'model', label: 'Model', hint: 'How a server\'s wipe clock runs.', rows: 3 },
  { key: 'openings', label: 'Server openings', hint: 'When a fresh server opens, and when that same server wipes.', rows: 3 },
  { key: 'wiped', label: 'Wiped', hint: 'What ROB RUN clears and converts.', rows: 3 },
  { key: 'kept', label: 'Kept', hint: 'What ROB RUN leaves on the account.', rows: 3 },
  { key: 'designChoice', label: 'Open design choice', hint: 'This is not locked for Clay\'s game yet.', rows: 3 },
  { key: 'timers', label: 'Other timers', hint: 'Maintenance, arena, and events.', rows: 3 },
];

export function Wipes({ hub, edit, hold, release }: EditorProps) {
  function setField(key: keyof WipeState, value: string, immediate: boolean) {
    edit('wipes', (current) => ({ ...current, wipes: { ...current.wipes, [key]: value } }), immediate);
  }

  const source = hub.wipes.source.trim();
  const link = /^https?:\/\//.test(source) ? source : '';

  return (
    <div className="page" {...sectionFocus('wipes', hold, release)}>
      <p className="kicker">Production</p>
      <h1>Wipe schedule</h1>
      <p className="deck">
        Each server keeps its own 7-day clock. The wiped-versus-kept split is still an open choice for this game.
      </p>
      {FIELDS.map((field) => (
        <label className="field" key={field.key}>
          <span>{field.label}</span>
          <textarea
            rows={field.rows}
            aria-label={field.label}
            placeholder={field.hint}
            value={hub.wipes[field.key]}
            onChange={(event) => setField(field.key, event.target.value, false)}
          />
        </label>
      ))}
      <div className="split">
        <label className="field">
          <span>Source</span>
          <input
            aria-label="Source"
            value={hub.wipes.source}
            onChange={(event) => setField('source', event.target.value, false)}
          />
          {link && <a className="texty" href={link} target="_blank" rel="noreferrer">Open the source</a>}
        </label>
        <label className="field">
          <span>Checked</span>
          <input
            type="date"
            aria-label="Source checked"
            value={hub.wipes.sourceChecked}
            onChange={(event) => setField('sourceChecked', event.target.value, true)}
          />
        </label>
      </div>
    </div>
  );
}
