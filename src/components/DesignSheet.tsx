import type { EditorProps } from '../types';
import { InlineText, ItemList, TierBoard, sectionFocus } from './editors';
import { PlansEditor } from './Plans';

const LINKS = [
  ['release', 'Release'],
  ['multiplayer', 'Multiplayer'],
  ['art', 'Art'],
  ['loops', 'Loops'],
  ['world', 'World'],
  ['tribute', 'Tribute'],
  ['death', 'Death'],
  ['scope', 'Scope'],
  ['ip', 'IP'],
];

export function DesignSheet(props: EditorProps) {
  const { hub, edit, hold, release } = props;
  return (
    <div className="page">
      <p className="kicker">Design sheet</p>
      <h1>Master design sheet</h1>
      <p className="deck">Mapped from the v4 sheet. Name, concept, and pillars live on Overview. Questions, budget, workflow, and the decision log have their own pages.</p>
      <nav className="subnav" aria-label="Design sheet sections">
        {LINKS.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
      </nav>

      <section className="panel block" id="release">
        <header className="panel-h">
          <span className="idx">02</span>
          <div>
            <h2>Release plan</h2>
            <p className="lede">Demo first. This is the Plans list.</p>
          </div>
        </header>
        <PlansEditor {...props} />
      </section>

      <section className="panel block" id="multiplayer" {...sectionFocus('multiplayer', hold, release)}>
        <header className="panel-h">
          <span className="idx">04</span>
          <div>
            <h2>Multiplayer</h2>
            <p className="lede">Hundreds of players, crews, separate arena instances, no wipes.</p>
          </div>
        </header>
        <ItemList
          items={hub.multiplayer}
          placeholder="Add a multiplayer note"
          addLabel="Add a note"
          onChange={(items, immediate) => edit('multiplayer', (current) => ({ ...current, multiplayer: items }), immediate)}
        />
      </section>

      <section className="panel block" id="art" {...sectionFocus('art', hold, release)}>
        <header className="panel-h">
          <span className="idx">05</span>
          <div>
            <h2>Art direction</h2>
            <p className="lede">Moody, dark, one cel-shader.</p>
          </div>
        </header>
        <ItemList
          items={hub.art}
          placeholder="Add an art note"
          addLabel="Add a note"
          onChange={(items, immediate) => edit('art', (current) => ({ ...current, art: items }), immediate)}
        />
      </section>

      <section className="panel block" id="loops" {...sectionFocus('loops', hold, release)}>
        <header className="panel-h">
          <span className="idx">06</span>
          <div>
            <h2>Core loops</h2>
            <p className="lede">Moment, session, and the longer cycle.</p>
          </div>
        </header>
        <label className="field">
          <span>Moment to moment</span>
          <textarea
            rows={3}
            value={hub.loops.moment}
            aria-label="Moment to moment"
            onChange={(event) => edit('loops', (current) => ({ ...current, loops: { ...current.loops, moment: event.target.value } }), false)}
          />
        </label>
        <label className="field">
          <span>Session</span>
          <textarea
            rows={3}
            value={hub.loops.session}
            aria-label="Session loop"
            onChange={(event) => edit('loops', (current) => ({ ...current, loops: { ...current.loops, session: event.target.value } }), false)}
          />
        </label>
        <label className="field">
          <span>Cycle</span>
          <textarea
            rows={3}
            value={hub.loops.cycle}
            aria-label="Cycle"
            onChange={(event) => edit('loops', (current) => ({ ...current, loops: { ...current.loops, cycle: event.target.value } }), false)}
          />
        </label>
      </section>

      <section className="panel block" id="world" {...sectionFocus('world', hold, release)}>
        <header className="panel-h">
          <span className="idx">07</span>
          <div>
            <h2>World and property</h2>
            <p className="lede">Districts, sectors, rentable templated settlements. Travel is on foot.</p>
          </div>
        </header>
        <ItemList
          items={hub.world}
          placeholder="Add a world note"
          addLabel="Add a note"
          onChange={(items, immediate) => edit('world', (current) => ({ ...current, world: items }), immediate)}
        />
      </section>

      <section className="panel block" id="tribute" {...sectionFocus('tribute', hold, release)}>
        <header className="panel-h">
          <span className="idx">08</span>
          <div>
            <h2>Tribute system</h2>
            <p className="lede">Lottery, volunteer, and a later election.</p>
          </div>
        </header>
        <ItemList
          items={hub.tribute}
          placeholder="Add a tribute note"
          addLabel="Add a note"
          onChange={(items, immediate) => edit('tribute', (current) => ({ ...current, tribute: items }), immediate)}
        />
      </section>

      <section className="panel block" id="death" {...sectionFocus('death', hold, release)}>
        <header className="panel-h">
          <span className="idx">09</span>
          <div>
            <h2>Death rule</h2>
            <p className="lede">Only the tribute resets. The district stays.</p>
          </div>
        </header>
        <ItemList
          items={hub.death}
          placeholder="Add a death-rule note"
          addLabel="Add a note"
          onChange={(items, immediate) => edit('death', (current) => ({ ...current, death: items }), immediate)}
        />
      </section>

      <section className="block" id="scope" {...sectionFocus('scope', hold, release)}>
        <header className="page-sub">
          <span className="idx">10</span>
          <div>
            <h2>Scope tiers</h2>
            <p className="lede">P0 is the demo foundation. P1 is the public demo. P2 is later. Cut stays out. Drag a row, or use the tier menu.</p>
          </div>
        </header>
        <TierBoard
          value={hub.scope}
          tiers={[
            { id: 'p0', label: 'P0', hint: 'Demo foundation' },
            { id: 'p1', label: 'P1', hint: 'Public demo' },
            { id: 'p2', label: 'P2', hint: 'Later' },
            { id: 'cut', label: 'Cut for now', hint: 'Not in this build' },
          ]}
          addLabel="Add"
          onChange={(scope, immediate) => edit('scope', (current) => ({ ...current, scope }), immediate)}
        />
      </section>

      <section className="panel block" id="ip" {...sectionFocus('ip', hold, release)}>
        <header className="panel-h">
          <span className="idx">14</span>
          <div>
            <h2>IP note</h2>
            <p className="lede">Hunger Games-owned names get renamed.</p>
          </div>
        </header>
        <InlineText
          multiline
          label="IP note"
          value={hub.ipNote}
          onChange={(value, immediate) => edit('ip', (current) => ({ ...current, ipNote: value }), immediate)}
        />
      </section>
    </div>
  );
}
