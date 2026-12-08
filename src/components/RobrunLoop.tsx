import { useState } from 'react';
import { nid, prettyDate } from '../format';
import type { Confidence, EditorProps, LoopBasis, LoopStatus, LoopStep, RobrunLoop as LoopState } from '../types';
import { AutoTextarea, ItemList, sectionFocus } from './editors';

const CONFIDENCE: { id: Confidence; label: string; hint: string }[] = [
  { id: 'official', label: 'Official', hint: 'Read on a Kefir page: the Steam store page or the Help Center.' },
  { id: 'secondary', label: 'Fan wiki / guide', hint: 'Reported by fan wikis or guides, often from game files.' },
  { id: 'conflicting', label: 'Conflicting', hint: 'Sources disagree or the numbers are out of date.' },
  { id: 'unverified', label: 'Unverified', hint: 'No reliable source.' },
];

const STATUS: { id: LoopStatus; label: string; hint: string }[] = [
  { id: 'adapt', label: 'Adapt', hint: "Clay keeps this ROB RUN idea." },
  { id: 'replace', label: 'Replace / change', hint: 'Clay drops or alters it, or adds something ROB RUN lacks.' },
  { id: 'undecided', label: 'Not yet decided', hint: 'No decision recorded.' },
];

const BASIS: { id: LoopBasis; label: string }[] = [
  { id: 'recorded', label: 'Recorded in the portal' },
  { id: 'brief', label: "Per Clay's brief, not in the log" },
  { id: 'proposal', label: 'Proposal' },
  { id: 'none', label: 'No decision' },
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

function seeAlso(ref: string): { label: string; route: string } | null {
  if (!ref) return null;
  if (ref === 'wipes') return { label: 'Wipe schedule', route: 'wipes' };
  return { label: 'District & Housing Structure', route: 'housing' };
}

function StepControls({
  steps,
  index,
  locked,
  onChange,
}: {
  steps: LoopStep[];
  index: number;
  locked: boolean;
  onChange: (next: LoopStep[]) => void;
}) {
  const [confirm, setConfirm] = useState(false);
  function move(direction: number) {
    const next = steps.slice();
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    const [row] = next.splice(index, 1);
    next.splice(target, 0, row);
    onChange(next);
  }
  return (
    <div className="row-actions">
      <button type="button" onClick={() => move(-1)} disabled={locked || index === 0} aria-label="Move up">Up</button>
      <button type="button" onClick={() => move(1)} disabled={locked || index === steps.length - 1} aria-label="Move down">Down</button>
      <button
        type="button"
        className={confirm ? 'danger' : ''}
        onClick={() => {
          if (confirm) {
            onChange(steps.filter((_, position) => position !== index));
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

export function RobrunLoop({ hub, edit, hold, release, onJump }: EditorProps) {
  const loop = hub.robrunLoop;
  const [confidence, setConfidence] = useState<Confidence | 'all'>('all');
  const [status, setStatus] = useState<LoopStatus | 'all'>('all');

  function patch(partial: Partial<LoopState>, immediate: boolean) {
    edit('robrunLoop', (current) => ({ ...current, robrunLoop: { ...current.robrunLoop, ...partial } }), immediate);
  }

  function setStep(id: string, partial: Partial<LoopStep>, immediate: boolean) {
    patch({ steps: loop.steps.map((item) => (item.id === id ? { ...item, ...partial } : item)) }, immediate);
  }

  const filtered = confidence !== 'all' || status !== 'all';
  const shown = loop.steps.filter(
    (item) => (confidence === 'all' || item.confidence === confidence) && (status === 'all' || item.status === status),
  );

  return (
    <div className="page" {...sectionFocus('robrunLoop', hold, release)}>
      <p className="kicker">Game</p>
      <h1>ROB RUN Gameplay Loop</h1>
      <p className="deck">
        The whole ROB RUN player journey, in order. Every step has its sources, a confidence level, and whether Clay adapts it, replaces it, or has not decided.
      </p>

      <label className="field">
        <span>Summary</span>
        <AutoTextarea rows={3} aria-label="Summary" value={loop.summary} onChange={(event) => patch({ summary: event.target.value }, false)} />
      </label>

      <details className="panel legend">
        <summary>How to read the flags</summary>
        <AutoTextarea rows={4} aria-label="How to read" value={loop.howToRead} onChange={(event) => patch({ howToRead: event.target.value }, false)} />
      </details>

      <section className="panel" aria-label="Filters">
        <p className="filter-label">Confidence</p>
        <div className="mini" role="group" aria-label="Filter steps by confidence">
          <button type="button" aria-pressed={confidence === 'all'} className={confidence === 'all' ? 'on' : ''} onClick={() => setConfidence('all')}>
            All {loop.steps.length}
          </button>
          {CONFIDENCE.map((level) => (
            <button
              type="button"
              key={level.id}
              title={level.hint}
              aria-pressed={confidence === level.id}
              className={confidence === level.id ? 'on' : ''}
              onClick={() => setConfidence(level.id)}
            >
              {level.label} {loop.steps.filter((item) => item.confidence === level.id).length}
            </button>
          ))}
        </div>
        <p className="filter-label">Clay's status</p>
        <div className="mini" role="group" aria-label="Filter steps by status">
          <button type="button" aria-pressed={status === 'all'} className={status === 'all' ? 'on' : ''} onClick={() => setStatus('all')}>
            All {loop.steps.length}
          </button>
          {STATUS.map((level) => (
            <button
              type="button"
              key={level.id}
              title={level.hint}
              aria-pressed={status === level.id}
              className={status === level.id ? 'on' : ''}
              onClick={() => setStatus(level.id)}
            >
              {level.label} {loop.steps.filter((item) => item.status === level.id).length}
            </button>
          ))}
        </div>
        {filtered && (
          <p className="live-note">
            Showing {shown.length} of {loop.steps.length} steps. Reordering is off while a filter is on.{' '}
            <button type="button" className="texty" onClick={() => { setConfidence('all'); setStatus('all'); }}>Clear filters</button>
          </p>
        )}
      </section>

      <div className="stack">
        {shown.length === 0 && <p className="empty">No steps match these filters.</p>}
        {shown.map((item) => {
          const index = loop.steps.findIndex((entry) => entry.id === item.id);
          const urls = links(item.sources);
          const also = seeAlso(item.housingRef);
          return (
            <article className={`card finding conf-${item.confidence} status-${item.status}`} key={item.id}>
              <div className="step-head">
                <span className="step-no" aria-label={`Step ${index + 1}`}>{String(index + 1).padStart(2, '0')}</span>
                <AutoTextarea
                  rows={1}
                  aria-label="Step title"
                  value={item.title}
                  placeholder="Step title"
                  onChange={(event) => setStep(item.id, { title: event.target.value }, false)}
                />
              </div>
              <div className="flag-row">
                <label className="field">
                  <span>Confidence</span>
                  <select aria-label="Confidence" value={item.confidence} onChange={(event) => setStep(item.id, { confidence: event.target.value as Confidence }, true)}>
                    {CONFIDENCE.map((level) => <option key={level.id} value={level.id}>{level.label}</option>)}
                  </select>
                </label>
                <label className="field">
                  <span>Clay's status</span>
                  <select aria-label="Clay's status" value={item.status} onChange={(event) => setStep(item.id, { status: event.target.value as LoopStatus }, true)}>
                    {STATUS.map((level) => <option key={level.id} value={level.id}>{level.label}</option>)}
                  </select>
                </label>
                <label className="field">
                  <span>Basis</span>
                  <select aria-label="Basis" value={item.basis} onChange={(event) => setStep(item.id, { basis: event.target.value as LoopBasis }, true)}>
                    {BASIS.map((level) => <option key={level.id} value={level.id}>{level.label}</option>)}
                  </select>
                </label>
              </div>
              <AutoTextarea
                rows={3}
                aria-label="Step description"
                value={item.description}
                placeholder="What happens in ROB RUN"
                onChange={(event) => setStep(item.id, { description: event.target.value }, false)}
              />
              <label className="field">
                <span>For Clay's game</span>
                <AutoTextarea
                  rows={2}
                  aria-label="Clay note"
                  value={item.clayNote}
                  placeholder="Adapt, replace or undecided, and why"
                  onChange={(event) => setStep(item.id, { clayNote: event.target.value }, false)}
                />
              </label>
              {also && (
                <p className="live-note">
                  Housing facts overlap: see{' '}
                  <button type="button" className="texty" onClick={() => onJump?.(also.route)}>{also.label}</button>.
                </p>
              )}
              <label className="field">
                <span>Sources, one link per line</span>
                <AutoTextarea
                  rows={2}
                  aria-label="Sources, one link per line"
                  value={item.sources}
                  onChange={(event) => setStep(item.id, { sources: event.target.value }, false)}
                />
              </label>
              {urls.length > 0 && (
                <ul className="sources">
                  {urls.map((url) => (
                    <li key={url}><a href={url} target="_blank" rel="noreferrer">{host(url)}</a></li>
                  ))}
                </ul>
              )}
              <StepControls steps={loop.steps} index={index} locked={filtered} onChange={(next) => patch({ steps: next }, true)} />
            </article>
          );
        })}
      </div>
      <button
        type="button"
        className="btn"
        onClick={() => {
          setConfidence('all');
          setStatus('all');
          patch({
            steps: [...loop.steps, {
              id: nid(), order: loop.steps.length + 1, title: '', confidence: 'unverified', status: 'undecided',
              basis: 'none', description: '', sources: '', clayNote: '', housingRef: '',
            }],
          }, true);
        }}
      >
        Add a step
      </button>

      <section className="panel">
        <header className="panel-h"><h2>Notable gaps</h2></header>
        <ItemList items={loop.gaps} onChange={(items, immediate) => patch({ gaps: items }, immediate)} placeholder="A gap in the research" addLabel="Add a gap" />
      </section>

      <section className="panel">
        <header className="panel-h"><h2>What the flags rest on</h2></header>
        <ItemList items={loop.clayContext} onChange={(items, immediate) => patch({ clayContext: items }, immediate)} placeholder="A note about Clay's recorded decisions" addLabel="Add a note" />
      </section>

      <div className="split">
        <label className="field">
          <span>Main source</span>
          <input aria-label="Source" value={loop.source} onChange={(event) => patch({ source: event.target.value }, false)} />
        </label>
        <label className="field">
          <span>Checked {loop.sourceChecked ? `(${prettyDate(loop.sourceChecked)})` : ''}</span>
          <input type="date" aria-label="Source checked" value={loop.sourceChecked} onChange={(event) => patch({ sourceChecked: event.target.value }, true)} />
        </label>
      </div>
    </div>
  );
}
