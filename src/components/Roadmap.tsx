import { useState } from 'react';
import { money, prettyDate } from '../format';
import type { EditorProps, Roadmap as RoadmapState, RoadmapPhase, RoadmapStatus, RoadmapWeek } from '../types';
import { AutoTextarea, ItemList, sectionFocus } from './editors';

const STATUS: { id: RoadmapStatus; label: string }[] = [
  { id: 'not_started', label: 'Not started' },
  { id: 'in_progress', label: 'In progress' },
  { id: 'done', label: 'Done' },
];

const SPEND_PARTS: { key: 'ai' | 'assets' | 'freelance' | 'steamMarketing' | 'hostingTests'; label: string }[] = [
  { key: 'ai', label: 'AI tools' },
  { key: 'assets', label: 'Assets, SFX, UI' },
  { key: 'freelance', label: 'Freelancers' },
  { key: 'steamMarketing', label: 'Steam, store art, trailer' },
  { key: 'hostingTests', label: 'Hosting and playtests' },
];

function host(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function Roadmap({ hub, edit, hold, release }: EditorProps) {
  const roadmap = hub.roadmap;
  const [weekFilter, setWeekFilter] = useState<string>('all');

  function patch(partial: Partial<RoadmapState>, immediate: boolean) {
    edit('roadmap', (current) => ({ ...current, roadmap: { ...current.roadmap, ...partial } }), immediate);
  }

  function setPhase(id: string, partial: Partial<RoadmapPhase>, immediate: boolean) {
    patch({ phases: roadmap.phases.map((item) => (item.id === id ? { ...item, ...partial } : item)) }, immediate);
  }

  function setWeek(id: string, partial: Partial<RoadmapWeek>, immediate: boolean) {
    patch({ weekly: roadmap.weekly.map((item) => (item.id === id ? { ...item, ...partial } : item)) }, immediate);
  }

  const totals = SPEND_PARTS.map((part) => ({
    ...part,
    amount: roadmap.phases.reduce((sum, phase) => sum + phase.spend[part.key], 0),
  }));
  const spendTotal = totals.reduce((sum, part) => sum + part.amount, 0);
  const budgetTotal = hub.budget.total;
  const left = budgetTotal - spendTotal;
  const done = roadmap.phases.filter((phase) => phase.status === 'done').length;
  const firstPhase = roadmap.phases.find((phase) => phase.id === roadmap.firstPhaseId);
  const shownWeeks = weekFilter === 'all' ? roadmap.weekly : roadmap.weekly.filter((week) => week.phase === weekFilter);
  const phaseName = (id: string) => roadmap.phases.find((phase) => phase.id === id)?.name ?? id;
  const phaseTag = (id: string) => `P${roadmap.phases.findIndex((phase) => phase.id === id)}`;

  return (
    <div className="page rm" {...sectionFocus('roadmap', hold, release)}>
      <p className="kicker">Production</p>
      <h1>Roadmap</h1>
      <p className="deck">
        Phases, the week-by-week plan and the AI-in-engine research for a playable demo. {roadmap.phases.length} phases, {roadmap.weekly.length} weeks, {prettyDate(roadmap.startDate)} to {prettyDate(roadmap.demoLockDate)}.
      </p>

      <label className="field">
        <span>Summary</span>
        <AutoTextarea
          rows={3}
          aria-label="Summary"
          value={roadmap.summary}
          onChange={(event) => patch({ summary: event.target.value }, false)}
        />
      </label>

      <nav className="subnav" aria-label="On this page">
        {[
          ['rm-verdict', 'Verdict'],
          ['rm-phases', 'Phases'],
          ['rm-spend', 'Spend'],
          ['rm-weekly', 'Week by week'],
          ['rm-research', 'Research'],
          ['rm-risks', 'Risks and cuts'],
        ].map(([id, label]) => (
          <a key={id} href={`#${id}`} onClick={(event) => { event.preventDefault(); document.getElementById(id)?.scrollIntoView(); }}>{label}</a>
        ))}
      </nav>

      <section className="panel block" id="rm-verdict">
        <header className="panel-h">
          <div>
            <h2>Engine verdict and first phase</h2>
            <p className="live-note">Unity 6.3 LTS with Fish-Net is the baseline. Phase 1 ends with a go/no-go check.</p>
          </div>
        </header>
        <label className="field">
          <span>Engine verdict</span>
          <AutoTextarea
            rows={3}
            aria-label="Engine verdict"
            value={roadmap.engineVerdict}
            onChange={(event) => patch({ engineVerdict: event.target.value }, false)}
          />
        </label>
        <label className="field">
          <span>First phase{firstPhase ? `: ${firstPhase.name}` : ''}</span>
          <AutoTextarea
            rows={3}
            aria-label="First phase focus"
            value={roadmap.firstPhaseFocus}
            onChange={(event) => patch({ firstPhaseFocus: event.target.value }, false)}
          />
        </label>
        <label className="field">
          <span>Pacing</span>
          <AutoTextarea
            rows={2}
            aria-label="Pacing"
            value={roadmap.pacing}
            onChange={(event) => patch({ pacing: event.target.value }, false)}
          />
        </label>
        <h3>Day to day</h3>
        <ItemList
          numbered
          items={roadmap.workflow}
          onChange={(items, immediate) => patch({ workflow: items }, immediate)}
          placeholder="A step in Clay's routine"
          addLabel="Add a step"
        />
      </section>

      <section className="panel block" id="rm-phases">
        <header className="panel-h">
          <div>
            <h2>Phases</h2>
            <p className="live-note">{done} of {roadmap.phases.length} done. Each phase has a goal, deliverables, exit criteria and the tools used.</p>
          </div>
        </header>
        <div className="stack">
          {roadmap.phases.map((phase, index) => (
            <article className="card rm-phase" data-status={phase.status} key={phase.id}>
              <div className="rm-top">
                <div className="rm-title">
                  <span className="idx">P{index} · {phase.weeks}</span>
                  <h3>{phase.name}</h3>
                  <p className="live-note">{prettyDate(phase.start)} to {prettyDate(phase.end)} · {money(phase.spend.total)}</p>
                </div>
                <select
                  aria-label={`Status of ${phase.name}`}
                  value={phase.status}
                  onChange={(event) => setPhase(phase.id, { status: event.target.value as RoadmapStatus }, true)}
                >
                  {STATUS.map((status) => <option key={status.id} value={status.id}>{status.label}</option>)}
                </select>
              </div>
              <label className="field">
                <span>Goal</span>
                <AutoTextarea
                  rows={2}
                  aria-label={`Goal of ${phase.name}`}
                  value={phase.goal}
                  onChange={(event) => setPhase(phase.id, { goal: event.target.value }, false)}
                />
              </label>
              <details className="rm-more" open={phase.id === roadmap.firstPhaseId}>
                <summary>Deliverables, exit criteria and tools</summary>
                <h3>Deliverables</h3>
                <ItemList
                  items={phase.deliverables}
                  onChange={(items, immediate) => setPhase(phase.id, { deliverables: items }, immediate)}
                  placeholder="A deliverable"
                  addLabel="Add a deliverable"
                />
                <h3>Exit criteria</h3>
                <ItemList
                  items={phase.exit}
                  onChange={(items, immediate) => setPhase(phase.id, { exit: items }, immediate)}
                  placeholder="How we know it is done"
                  addLabel="Add an exit criterion"
                />
                <h3>AI tools and services</h3>
                <ItemList
                  items={phase.tools}
                  onChange={(items, immediate) => setPhase(phase.id, { tools: items }, immediate)}
                  placeholder="A tool"
                  addLabel="Add a tool"
                />
                <h3>Estimated spend</h3>
                <dl className="rm-spend-list">
                  {SPEND_PARTS.filter((part) => phase.spend[part.key] > 0).map((part) => (
                    <div key={part.key}><dt>{part.label}</dt><dd>{money(phase.spend[part.key])}</dd></div>
                  ))}
                </dl>
                {phase.spendNote && <p className="live-note">{phase.spendNote}</p>}
              </details>
            </article>
          ))}
        </div>
      </section>

      <section className="panel block" id="rm-spend">
        <header className="panel-h">
          <div>
            <h2>Spend against {money(budgetTotal)}</h2>
            <p className="live-note">
              About {money(spendTotal)} through the demo build, leaving about {money(left)}. Marketing beyond the trailer, the rest of the AI-tools line and most of the reserve come after the demo.
            </p>
          </div>
        </header>
        <div className="rm-bars">
          {totals.map((part) => (
            <div className="rm-bar" key={part.key}>
              <div className="rm-bar-top"><span>{part.label}</span><strong>{money(part.amount)}</strong></div>
              <div className="bar"><div className="bar-fill" style={{ width: `${Math.min(100, (part.amount / budgetTotal) * 100 * 4)}%` }} /></div>
            </div>
          ))}
        </div>
        <div className="rm-table" role="table" aria-label="Spend by phase">
          {roadmap.phases.map((phase, index) => (
            <div className="rm-trow" role="row" key={phase.id}>
              <span role="cell" className="rm-tname">P{index} {phase.name}</span>
              <strong role="cell">{money(phase.spend.total)}</strong>
            </div>
          ))}
          <div className="rm-trow rm-ttotal" role="row">
            <span role="cell" className="rm-tname">Through the demo</span>
            <strong role="cell">{money(spendTotal)}</strong>
          </div>
        </div>
      </section>

      <section className="panel block" id="rm-weekly">
        <header className="panel-h">
          <div>
            <h2>Week by week</h2>
            <p className="live-note">{roadmap.weekly.length} weeks from {prettyDate(roadmap.startDate)}. The last week of each phase is a buffer.</p>
          </div>
        </header>
        <div className="mini" role="group" aria-label="Filter weeks by phase">
          <button type="button" className={weekFilter === 'all' ? 'on' : ''} aria-pressed={weekFilter === 'all'} onClick={() => setWeekFilter('all')}>All</button>
          {roadmap.phases.map((phase, index) => (
            <button
              type="button"
              key={phase.id}
              className={weekFilter === phase.id ? 'on' : ''}
              aria-pressed={weekFilter === phase.id}
              title={phase.name}
              onClick={() => setWeekFilter(phase.id)}
            >
              P{index}
            </button>
          ))}
        </div>
        <div className="stack">
          {shownWeeks.map((week) => (
            <article className="card rm-week" data-status={week.status} key={week.id}>
              <div className="rm-top">
                <div className="rm-title">
                  <span className="idx">Week {week.week} · {prettyDate(week.start)} · {phaseTag(week.phase)} {phaseName(week.phase)}</span>
                </div>
                <select
                  aria-label={`Status of week ${week.week}`}
                  value={week.status}
                  onChange={(event) => setWeek(week.id, { status: event.target.value as RoadmapStatus }, true)}
                >
                  {STATUS.map((status) => <option key={status.id} value={status.id}>{status.label}</option>)}
                </select>
              </div>
              <AutoTextarea
                rows={2}
                aria-label={`Focus for week ${week.week}`}
                value={week.focus}
                onChange={(event) => setWeek(week.id, { focus: event.target.value }, false)}
              />
              <label className="field">
                <span>Clay's part</span>
                <AutoTextarea
                  rows={1}
                  aria-label={`Clay's part in week ${week.week}`}
                  value={week.clay}
                  onChange={(event) => setWeek(week.id, { clay: event.target.value }, false)}
                />
              </label>
            </article>
          ))}
        </div>
      </section>

      <section className="panel block" id="rm-research">
        <header className="panel-h">
          <div>
            <h2>AI-in-engine research</h2>
            <p className="live-note">Read on {prettyDate(roadmap.sourceChecked)}. Every price links to its source.</p>
          </div>
        </header>
        <div className="stack">
          {roadmap.research.map((item) => (
            <article className="card rm-research" key={item.id}>
              <h3>{item.topic}</h3>
              <p>{item.finding}</p>
              {item.cost && <p className="rm-cost"><strong>Cost:</strong> {item.cost}</p>}
              {item.url && (
                <ul className="sources">
                  <li><a href={item.url} target="_blank" rel="noreferrer">{host(item.url)}</a></li>
                </ul>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="panel block" id="rm-risks">
        <header className="panel-h">
          <div>
            <h2>Risks, scope cuts and open checks</h2>
            <p className="live-note">Cuts are listed in the order to make them.</p>
          </div>
        </header>
        <h3>Risks</h3>
        <ItemList
          items={roadmap.risks}
          onChange={(items, immediate) => patch({ risks: items }, immediate)}
          placeholder="A risk and the response"
          addLabel="Add a risk"
        />
        <h3>Scope cuts, in order</h3>
        <ItemList
          numbered
          items={roadmap.cuts}
          onChange={(items, immediate) => patch({ cuts: items }, immediate)}
          placeholder="A scope cut"
          addLabel="Add a cut"
        />
        <h3>Not verified</h3>
        <ItemList
          items={roadmap.notVerified}
          onChange={(items, immediate) => patch({ notVerified: items }, immediate)}
          placeholder="Something not yet confirmed"
          addLabel="Add an open check"
        />
      </section>
    </div>
  );
}
