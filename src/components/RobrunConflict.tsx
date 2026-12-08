import { useState } from 'react';
import { nid, prettyDate } from '../format';
import type { Confidence, EditorProps, HousingFinding, RobrunConflict as ConflictState, ConflictAdapt } from '../types';
import { AutoTextarea, ItemList, sectionFocus } from './editors';

const CONFIDENCE: { id: Confidence; label: string; hint: string }[] = [
  { id: 'official', label: 'Official', hint: 'Kefir says so on the Help Center or Steam.' },
  { id: 'secondary', label: 'Fan wiki / guide', hint: 'Reported by fan wikis or guides, often from game files. Kefir has not confirmed it.' },
  { id: 'conflicting', label: 'Conflicting', hint: 'Sources disagree or the numbers are out of date.' },
  { id: 'unverified', label: 'Unverified', hint: 'Not confirmed by any reliable source.' },
];

function links(value: string) {
  return value.split('\n').map((line) => line.trim()).filter((line) => /^https?:\/\//.test(line));
}

function host(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function Controls<T extends { id: string }>({
  list,
  index,
  onChange,
}: {
  list: T[];
  index: number;
  onChange: (next: T[]) => void;
}) {
  const [confirm, setConfirm] = useState(false);
  function move(direction: number) {
    const next = list.slice();
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    const [row] = next.splice(index, 1);
    next.splice(target, 0, row);
    onChange(next);
  }
  return (
    <div className="row-actions">
      <button type="button" onClick={() => move(-1)} disabled={index === 0} aria-label="Move up">Up</button>
      <button type="button" onClick={() => move(1)} disabled={index === list.length - 1} aria-label="Move down">Down</button>
      <button
        type="button"
        className={confirm ? 'danger' : ''}
        onClick={() => {
          if (confirm) {
            onChange(list.filter((_, position) => position !== index));
            setConfirm(false);
            return;
          }
          setConfirm(true);
          window.setTimeout(() => setConfirm(false), 2500);
        }}
      >
        {confirm ? 'Confirm' : 'Delete'}
      </button>
    </div>
  );
}

function jump(id: string) {
  document.getElementById(id)?.scrollIntoView();
}

export function RobrunConflict({ hub, edit, hold, release }: EditorProps) {
  const conflict = hub.robrunConflict;
  const [filter, setFilter] = useState<Confidence | 'all'>('all');

  function patch(partial: Partial<ConflictState>, immediate: boolean) {
    edit('robrunConflict', (current) => ({ ...current, robrunConflict: { ...current.robrunConflict, ...partial } }), immediate);
  }

  function setFinding(id: string, partial: Partial<HousingFinding>, immediate: boolean) {
    patch({ findings: conflict.findings.map((item) => (item.id === id ? { ...item, ...partial } : item)) }, immediate);
  }

  function setAdapt(id: string, partial: Partial<ConflictAdapt>, immediate: boolean) {
    patch({ adaptNotes: conflict.adaptNotes.map((item) => (item.id === id ? { ...item, ...partial } : item)) }, immediate);
  }

  const counts = CONFIDENCE.map((level) => ({
    ...level,
    count: conflict.findings.filter((item) => item.confidence === level.id).length,
  }));
  const shown = filter === 'all' ? conflict.findings : conflict.findings.filter((item) => item.confidence === filter);

  return (
    <div className="page" {...sectionFocus('robrunConflict', hold, release)}>
      <p className="kicker">Game</p>
      <h1>ROB RUN Conflict &amp; Control</h1>
      <p className="deck">
        How ROB RUN handles fights over settlements and districts, what is official and what is only in fan guides, and labelled proposals for Black Draw&apos;s capital assault. These proposals are not decisions.
      </p>

      <label className="field">
        <span>Summary</span>
        <AutoTextarea
          rows={4}
          aria-label="Summary"
          value={conflict.summary}
          onChange={(event) => patch({ summary: event.target.value }, false)}
        />
      </label>

      <label className="field">
        <span>How to read the labels</span>
        <AutoTextarea
          rows={3}
          aria-label="How to read the labels"
          value={conflict.howToRead}
          onChange={(event) => patch({ howToRead: event.target.value }, false)}
        />
      </label>

      <p className="live-note">
        Sources last checked {conflict.sourceChecked ? prettyDate(conflict.sourceChecked) : '—'}. {conflict.source}
      </p>

      <nav className="subnav" aria-label="On this page">
        <a href="#conflict-findings" onClick={(event) => { event.preventDefault(); jump('conflict-findings'); }}>Findings</a>
        <a href="#conflict-missing" onClick={(event) => { event.preventDefault(); jump('conflict-missing'); }}>Not in ROB RUN</a>
        <a href="#conflict-capital" onClick={(event) => { event.preventDefault(); jump('conflict-capital'); }}>Capital assault</a>
        <a href="#conflict-adapt" onClick={(event) => { event.preventDefault(); jump('conflict-adapt'); }}>Adapt notes</a>
        <a href="#conflict-questions" onClick={(event) => { event.preventDefault(); jump('conflict-questions'); }}>Open questions</a>
      </nav>

      <section className="panel block" id="conflict-findings">
        <header className="panel-h">
          <div>
            <h2>What ROB RUN actually does</h2>
            <p className="live-note">Facts only, each with its sources. Proposals are in the adapt notes.</p>
          </div>
        </header>

        <h3>Findings</h3>
        <div className="mini" role="group" aria-label="Filter findings by confidence">
          <button type="button" aria-pressed={filter === 'all'} className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>
            All {conflict.findings.length}
          </button>
          {counts.map((level) => (
            <button
              type="button"
              key={level.id}
              aria-pressed={filter === level.id}
              className={filter === level.id ? 'on' : ''}
              title={level.hint}
              onClick={() => setFilter(level.id)}
            >
              {level.label} {level.count}
            </button>
          ))}
        </div>

        <div className="stack">
          {shown.length === 0 && <p className="empty">No findings in this filter.</p>}
          {shown.map((item) => {
            const index = conflict.findings.findIndex((entry) => entry.id === item.id);
            const urls = links(item.sources);
            return (
              <article className={`card finding conf-${item.confidence}`} key={item.id}>
                <div className="card-top">
                  <AutoTextarea
                    rows={1}
                    aria-label="Finding topic"
                    value={item.topic}
                    placeholder="Topic"
                    onChange={(event) => setFinding(item.id, { topic: event.target.value }, false)}
                  />
                  <select
                    aria-label="Confidence"
                    value={item.confidence}
                    onChange={(event) => setFinding(item.id, { confidence: event.target.value as Confidence }, true)}
                  >
                    {CONFIDENCE.map((level) => <option key={level.id} value={level.id}>{level.label}</option>)}
                  </select>
                </div>
                <AutoTextarea
                  rows={4}
                  aria-label="Finding"
                  value={item.fact}
                  placeholder="What was found"
                  onChange={(event) => setFinding(item.id, { fact: event.target.value }, false)}
                />
                <AutoTextarea
                  rows={3}
                  aria-label="Sources, one link per line"
                  value={item.sources}
                  placeholder="Source links, one per line"
                  onChange={(event) => setFinding(item.id, { sources: event.target.value }, false)}
                />
                {urls.length > 0 && (
                  <ul className="sources">
                    {urls.map((url) => (
                      <li key={url}><a href={url} target="_blank" rel="noreferrer">{host(url)}</a></li>
                    ))}
                  </ul>
                )}
                <Controls list={conflict.findings} index={index} onChange={(next) => patch({ findings: next }, true)} />
              </article>
            );
          })}
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setFilter('all');
            patch({ findings: [...conflict.findings, { id: nid(), topic: '', confidence: 'unverified', fact: '', sources: '' }] }, true);
          }}
        >
          Add a finding
        </button>
      </section>

      <section className="panel block" id="conflict-missing">
        <header className="panel-h">
          <div>
            <h2>Not in ROB RUN, or not official</h2>
            <p className="live-note">Systems Kefir does not describe, or that exist only in fan guides.</p>
          </div>
        </header>
        <ItemList
          items={conflict.notInRobRun}
          onChange={(items, immediate) => patch({ notInRobRun: items }, immediate)}
          placeholder="Something ROB RUN does not have, or that is not official"
          addLabel="Add a gap"
        />
      </section>

      <section className="panel block" id="conflict-capital">
        <header className="panel-h">
          <div>
            <h2>Capital assault, as already recorded</h2>
            <p className="live-note">This is what the live portal, the v4 design sheet, and PROJECT-HUB.md already say. It is not a new invention, but the rules were never written down.</p>
          </div>
        </header>
        <label className="field">
          <span>What is already on record</span>
          <AutoTextarea
            rows={8}
            aria-label="What is already on record for capital assault"
            value={conflict.capitalAssault.recorded}
            onChange={(event) => patch({ capitalAssault: { ...conflict.capitalAssault, recorded: event.target.value } }, false)}
          />
        </label>
        <label className="field">
          <span>Verdict</span>
          <AutoTextarea
            rows={3}
            aria-label="Capital assault verdict"
            value={conflict.capitalAssault.verdict}
            onChange={(event) => patch({ capitalAssault: { ...conflict.capitalAssault, verdict: event.target.value } }, false)}
          />
        </label>
      </section>

      <section className="panel block" id="conflict-adapt">
        <header className="panel-h">
          <div>
            <h2>Capital assault adapt notes</h2>
            <p className="live-note">Every row is a proposal, not a decision. Values are starting ranges for Clay to review.</p>
          </div>
        </header>
        <div className="stack">
          {conflict.adaptNotes.length === 0 && <p className="empty">No adapt notes yet.</p>}
          {conflict.adaptNotes.map((item, index) => (
            <article className="card" key={item.id}>
              <div className="card-top">
                <AutoTextarea
                  rows={1}
                  aria-label="Adapt topic"
                  value={item.topic}
                  placeholder="Topic"
                  onChange={(event) => setAdapt(item.id, { topic: event.target.value }, false)}
                />
                <span className="pill">Proposal</span>
              </div>
              <AutoTextarea
                rows={3}
                aria-label="Proposal"
                value={item.proposal}
                placeholder="Proposal"
                onChange={(event) => setAdapt(item.id, { proposal: event.target.value }, false)}
              />
              <AutoTextarea
                rows={2}
                aria-label="Why"
                value={item.reason}
                placeholder="Why this range"
                onChange={(event) => setAdapt(item.id, { reason: event.target.value }, false)}
              />
              <Controls list={conflict.adaptNotes} index={index} onChange={(next) => patch({ adaptNotes: next }, true)} />
            </article>
          ))}
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => patch({ adaptNotes: [...conflict.adaptNotes, { id: nid(), topic: '', proposal: '', reason: '' }] }, true)}
        >
          Add a proposal
        </button>
      </section>

      <section className="panel block" id="conflict-questions">
        <header className="panel-h">
          <div>
            <h2>Open questions</h2>
          </div>
        </header>
        <ItemList
          items={conflict.openQuestions}
          onChange={(items, immediate) => patch({ openQuestions: items }, immediate)}
          placeholder="An unanswered question"
          addLabel="Add a question"
        />
      </section>

      <label className="field">
        <span>Source note</span>
        <AutoTextarea
          rows={2}
          aria-label="Source note"
          value={conflict.source}
          onChange={(event) => patch({ source: event.target.value }, false)}
        />
      </label>
    </div>
  );
}
