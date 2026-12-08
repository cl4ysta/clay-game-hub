import type { EditorProps } from '../types';
import { ItemList, sectionFocus } from './editors';

export function Workflow({ hub, edit, hold, release }: EditorProps) {
  const focus = sectionFocus('workflow', hold, release);
  function list(
    key: 'aiHandles' | 'clayHandles' | 'antiSlop' | 'buildOrder',
    placeholder: string,
    addLabel: string,
    numbered = false,
  ) {
    return (
      <ItemList
        numbered={numbered}
        items={hub.workflow[key]}
        placeholder={placeholder}
        addLabel={addLabel}
        onChange={(items, immediate) => edit('workflow', (current) => ({
          ...current,
          workflow: { ...current.workflow, [key]: items },
        }), immediate)}
      />
    );
  }

  return (
    <div className="page" {...focus}>
      <p className="kicker">Studio</p>
      <h1>Workflow</h1>
      <p className="deck">What the assistant does, what Clay keeps, and the order the game gets built.</p>
      <label className="field">
        <span>Note</span>
        <textarea
          rows={3}
          value={hub.workflow.note}
          aria-label="Workflow note"
          onChange={(event) => edit('workflow', (current) => ({
            ...current,
            workflow: { ...current.workflow, note: event.target.value },
          }), false)}
        />
      </label>
      <div className="split">
        <section className="panel">
          <h2>AI handles</h2>
          {list('aiHandles', 'Add a task', 'Add a task')}
        </section>
        <section className="panel">
          <h2>Clay handles</h2>
          {list('clayHandles', 'Add a responsibility', 'Add a responsibility')}
        </section>
      </div>
      <section className="panel">
        <h2>Anti-slop rules</h2>
        {list('antiSlop', 'Add a rule', 'Add a rule')}
      </section>
      <section className="panel">
        <h2>Build order</h2>
        <p className="lede">The same sequence as the timeline phases.</p>
        {list('buildOrder', 'Add a step', 'Add a step', true)}
      </section>
    </div>
  );
}
