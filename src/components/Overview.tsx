import { summarize } from '../finance';
import { money, prettyDate } from '../format';
import type { EditorProps } from '../types';
import { InlineText, ItemList, sectionFocus } from './editors';

export function Overview({ hub, edit, hold, release, onJump }: EditorProps) {
  const finance = summarize(hub.budget);
  const open = hub.questions.filter((question) => !question.resolved).length;
  const next = hub.timeline.items.find((item) => item.status !== 'done');
  const latest = hub.decisions[0];

  return (
    <div className="page">
      <p className="kicker">Overview</p>
      <div {...sectionFocus('name', hold, release)}>
        <InlineText
          className="game-title"
          label="game name"
          value={hub.name}
          placeholder="Name the game"
          onChange={(value, immediate) => edit('name', (current) => ({ ...current, name: value }), immediate)}
        />
        <p className="name-status">working title, subject to change</p>
        <div className="labels">
          <span>Working labels</span>
          {hub.workingLabels.map((label) => (
            <button
              type="button"
              className="pill"
              key={label}
              onClick={() => edit('name', (current) => ({
                ...current,
                workingLabels: current.workingLabels.filter((entry) => entry !== label),
              }), true)}
              aria-label={`Remove working label ${label}`}
            >
              {label} <span aria-hidden="true">×</span>
            </button>
          ))}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              const label = String(data.get('label') || '').trim();
              if (!label) return;
              edit('name', (current) => ({
                ...current,
                workingLabels: current.workingLabels.some((entry) => entry.toLowerCase() === label.toLowerCase())
                  ? current.workingLabels
                  : [...current.workingLabels, label],
              }), true);
              event.currentTarget.reset();
            }}
          >
            <input name="label" aria-label="Add a working label" placeholder="Add a label" />
          </form>
        </div>
      </div>
      <p className="live-note">Edits save to the shared hub and show up for everyone within a few seconds. Click a line of text to change it.</p>


      {hub.nameShortlist?.items?.length ? (
        <section className="panel" {...sectionFocus('name', hold, release)}>
          <header className="panel-h">
            <div>
              <h2>Name shortlist</h2>
              <p className="lede">
                {hub.nameShortlist.drafted ? `Drafted ${prettyDate(hub.nameShortlist.drafted)}. ` : ''}
                {hub.nameShortlist.status || 'Final pick pending Clay'}
              </p>
            </div>
          </header>
          {hub.nameShortlist.note ? <p className="muted shortlist-note">{hub.nameShortlist.note}</p> : null}
          <ol className="shortlist">
            {hub.nameShortlist.items.map((item, index) => (
              <li className={`shortlist-card${item.picked ? ' picked' : ''}`} key={item.id}>
                <p className="shortlist-title">
                  <span className="num-idx">{index + 1}</span>
                  {item.title}
                  {item.picked ? <span className="pick-badge">Picked as Black Draw</span> : null}
                </p>
                <p>{item.rationale}</p>
                <p className="muted"><span className="shortlist-label">Conflict check.</span> {item.conflict}</p>
              </li>
            ))}
          </ol>
          {hub.nameShortlist.termRenames?.length ? (
            <>
              <h3>Proposed term renames</h3>
              <p className="lede">Proposals only. These replace ROB RUN settlement, plot, and deed language with district-themed words.</p>
              <ul className="rename-list">
                {hub.nameShortlist.termRenames.map((item) => (
                  <li key={item.id}>
                    <p className="shortlist-title">
                      <span className="muted">{item.from}</span>
                      <span aria-hidden="true"> → </span>
                      {item.to}
                    </p>
                    <p className="muted">{item.note}</p>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </section>
      ) : null}


      <div className="stats">
        <article className={`stat ${finance.leftTotal < 0 ? 'warn' : ''}`}>
          <span>Left of total</span>
          <strong>{money(finance.leftTotal)}</strong>
        </article>
        <article className={`stat ${finance.leftReserve < 0 ? 'warn' : ''}`}>
          <span>Left of reserve</span>
          <strong>{money(finance.leftReserve)}</strong>
        </article>
        <article className="stat">
          <span>Open questions</span>
          <strong>{open}</strong>
        </article>
        <article className="stat">
          <span>Next up</span>
          <strong>{next ? next.title : 'All marked done'}</strong>
        </article>
      </div>

      <div className="mini">
        <button type="button" onClick={() => onJump?.('features')}>Need · {hub.features.need.length}</button>
        <button type="button" onClick={() => onJump?.('features')}>Love · {hub.features.love.length}</button>
        <button type="button" onClick={() => onJump?.('features')}>Dream · {hub.features.dream.length}</button>
        <button type="button" onClick={() => onJump?.('ideas')}>Ideas · {hub.ideas.length}</button>
        <button type="button" onClick={() => onJump?.('budget')}>Planned · {money(finance.planned)}</button>
      </div>

      <section className="panel" {...sectionFocus('concept', hold, release)}>
        <header className="panel-h">
          <div>
            <h2>Concept</h2>
            <p className="lede">The one-paragraph pitch, the hook, and the pillars.</p>
          </div>
        </header>
        <InlineText
          multiline
          label="concept"
          value={hub.concept}
          onChange={(value, immediate) => edit('concept', (current) => ({ ...current, concept: value }), immediate)}
        />
        <h3>Hook</h3>
        <InlineText
          multiline
          label="hook"
          value={hub.hook}
          onChange={(value, immediate) => edit('concept', (current) => ({ ...current, hook: value }), immediate)}
        />
        <h3>Pillars</h3>
        <ItemList
          items={hub.pillars}
          placeholder="Add a pillar"
          addLabel="Add a pillar"
          onChange={(items, immediate) => edit('concept', (current) => ({ ...current, pillars: items }), immediate)}
        />
      </section>

      <div className="split">
        <section className="panel">
          <header className="panel-h">
            <div>
              <h2>Latest decision</h2>
              <p className="lede">{latest ? `${prettyDate(latest.date)} · ${latest.status === 'killed' ? 'Killed' : 'Chosen'}` : 'None yet'}</p>
            </div>
          </header>
          {latest ? (
            <>
              <p>{latest.text}</p>
              {latest.reason && <p className="muted">{latest.reason}</p>}
            </>
          ) : (
            <p className="empty">No decisions yet.</p>
          )}
          <button type="button" className="texty" onClick={() => onJump?.('decisions')}>Open the log</button>
        </section>
        <section className="panel">
          <header className="panel-h">
            <div>
              <h2>Release plan</h2>
              <p className="lede">The same list as Plans.</p>
            </div>
          </header>
          <ul className="quiet">
            {hub.plans.slice(0, 3).map((plan) => <li key={plan.id}>{plan.text}</li>)}
          </ul>
          <button type="button" className="texty" onClick={() => onJump?.('plans')}>Edit plans</button>
        </section>
      </div>
    </div>
  );
}
