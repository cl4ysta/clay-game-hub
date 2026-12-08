import type { ContentPolicy as Policy, EditorProps } from '../types';
import { ItemList, sectionFocus } from './editors';

export function ContentPolicy({ hub, edit, hold, release }: EditorProps) {
  function setText(key: 'approach' | 'gamblingNote' | 'source' | 'sourceChecked', value: string, immediate: boolean) {
    edit('contentPolicy', (current) => ({
      ...current,
      contentPolicy: { ...current.contentPolicy, [key]: value },
    }), immediate);
  }

  function setList(key: 'included' | 'excluded', items: Policy['included'], immediate: boolean) {
    edit('contentPolicy', (current) => ({
      ...current,
      contentPolicy: { ...current.contentPolicy, [key]: items },
    }), immediate);
  }

  const source = hub.contentPolicy.source.trim();
  const link = /^https?:\/\//.test(source) ? source : '';

  return (
    <div className="page" {...sectionFocus('contentPolicy', hold, release)}>
      <p className="kicker">Studio</p>
      <h1>Age rating and content policy</h1>
      <p className="deck">
        No ESRB or PEGI badge. Steam's Mature Content Description carries the rating, for a mature audience.
      </p>
      <label className="field">
        <span>Rating approach</span>
        <textarea
          rows={3}
          aria-label="Rating approach"
          value={hub.contentPolicy.approach}
          onChange={(event) => setText('approach', event.target.value, false)}
        />
      </label>
      <section className="panel">
        <header className="panel-h">
          <div>
            <h2>In</h2>
            <p className="lede">Content descriptors Clay is keeping.</p>
          </div>
        </header>
        <ItemList
          items={hub.contentPolicy.included}
          placeholder="Add a descriptor"
          addLabel="Add a descriptor"
          onChange={(items, immediate) => setList('included', items, immediate)}
        />
      </section>
      <label className="field">
        <span>Gambling note</span>
        <textarea
          rows={3}
          aria-label="Gambling note"
          value={hub.contentPolicy.gamblingNote}
          onChange={(event) => setText('gamblingNote', event.target.value, false)}
        />
      </label>
      <section className="panel">
        <header className="panel-h">
          <div>
            <h2>Out</h2>
            <p className="lede">Content that stays out of the game.</p>
          </div>
        </header>
        <ItemList
          items={hub.contentPolicy.excluded}
          placeholder="Add an exclusion"
          addLabel="Add an exclusion"
          onChange={(items, immediate) => setList('excluded', items, immediate)}
        />
      </section>
      <div className="split">
        <label className="field">
          <span>Source</span>
          <input
            aria-label="Source"
            value={hub.contentPolicy.source}
            onChange={(event) => setText('source', event.target.value, false)}
          />
          {link && <a className="texty" href={link} target="_blank" rel="noreferrer">Open the Steam page</a>}
        </label>
        <label className="field">
          <span>Checked</span>
          <input
            type="date"
            aria-label="Source checked"
            value={hub.contentPolicy.sourceChecked}
            onChange={(event) => setText('sourceChecked', event.target.value, true)}
          />
        </label>
      </div>
    </div>
  );
}
