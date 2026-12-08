import type { EditorProps } from '../types';
import { ItemList, sectionFocus } from './editors';

export function PlansEditor({ hub, edit, hold, release }: EditorProps) {
  return (
    <div {...sectionFocus('plans', hold, release)}>
      <ItemList
        items={hub.plans}
        placeholder="What are we doing, and in what order?"
        addLabel="Add a plan"
        onChange={(items, immediate) => edit('plans', (current) => ({ ...current, plans: items }), immediate)}
      />
    </div>
  );
}

export function Plans(props: EditorProps) {
  return (
    <div className="page">
      <p className="kicker">Game</p>
      <h1>Plans</h1>
      <p className="deck">The release plan and anything else Clay wants written down before it becomes a feature or a phase.</p>
      <section className="panel">
        <PlansEditor {...props} />
      </section>
    </div>
  );
}
