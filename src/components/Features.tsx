import type { EditorProps } from '../types';
import { ItemList, TierBoard, sectionFocus } from './editors';

export function Features({ hub, edit, hold, release }: EditorProps) {
  return (
    <div className="page">
      <p className="kicker">Game</p>
      <h1>Features</h1>
      <p className="deck">Three tiers. A higher tier never delays a Need to have. Use Up and Down to reorder. The menu moves a row to another tier. On a desktop, drag the grip.</p>
      <div {...sectionFocus('features', hold, release)}>
        <TierBoard
          value={hub.features}
          tiers={[
            { id: 'need', label: 'Need to have', short: 'Need', hint: 'The demo does not ship without these.' },
            { id: 'love', label: 'Would love to have', short: 'Love', hint: 'After every Need is in.' },
            { id: 'dream', label: 'Absolute dream', short: 'Dream', hint: 'Never delays a Need.' },
          ]}
          addLabel="Add a feature"
          onChange={(features, immediate) => edit('features', (current) => ({ ...current, features }), immediate)}
        />
      </div>
      <section className="panel" {...sectionFocus('philosophy', hold, release)}>
        <header className="panel-h">
          <div>
            <h2>Build philosophy</h2>
            <p className="lede">How scope is decided.</p>
          </div>
        </header>
        <ItemList
          numbered
          items={hub.philosophy}
          placeholder="Add a rule"
          addLabel="Add a rule"
          onChange={(items, immediate) => edit('philosophy', (current) => ({ ...current, philosophy: items }), immediate)}
        />
      </section>
    </div>
  );
}
