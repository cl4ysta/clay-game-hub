import { useState } from 'react';
import { nid, prettyDate } from '../format';
import type { Confidence, EditorProps, Housing as HousingState, HousingDistrict, HousingFinding, HousingRule } from '../types';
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

export function Housing({ hub, edit, hold, release }: EditorProps) {
  const housing = hub.housing;
  const [filter, setFilter] = useState<Confidence | 'all'>('all');

  function patch(partial: Partial<HousingState>, immediate: boolean) {
    edit('housing', (current) => ({ ...current, housing: { ...current.housing, ...partial } }), immediate);
  }

  function setFinding(id: string, partial: Partial<HousingFinding>, immediate: boolean) {
    patch({ findings: housing.findings.map((item) => (item.id === id ? { ...item, ...partial } : item)) }, immediate);
  }

  function setDistrict(id: string, partial: Partial<HousingDistrict>, immediate: boolean) {
    patch({ clayDistricts: housing.clayDistricts.map((item) => (item.id === id ? { ...item, ...partial } : item)) }, immediate);
  }

  function setRule(id: string, partial: Partial<HousingRule>, immediate: boolean) {
    patch({ clayRules: housing.clayRules.map((item) => (item.id === id ? { ...item, ...partial } : item)) }, immediate);
  }

  const counts = CONFIDENCE.map((level) => ({
    ...level,
    count: housing.findings.filter((item) => item.confidence === level.id).length,
  }));
  const shown = filter === 'all' ? housing.findings : housing.findings.filter((item) => item.confidence === filter);
  const mapped = housing.clayRules.filter((rule) => rule.basis === 'mapped').length;

  return (
    <div className="page" {...sectionFocus('housing', hold, release)}>
      <p className="kicker">Game</p>
      <h1>District &amp; Housing Structure</h1>
      <p className="deck">
        How ROB RUN lays out districts and housing, what is confirmed and what is not, and the structure proposed for Clay's game: 5 districts, hex plots, several houses per plot.
      </p>

      <label className="field">
        <span>Summary</span>
        <AutoTextarea
          rows={3}
          aria-label="Summary"
          value={housing.summary}
          onChange={(event) => patch({ summary: event.target.value }, false)}
        />
      </label>

      <nav className="subnav" aria-label="On this page">
        <a href="#housing-robrun" onClick={(event) => { event.preventDefault(); document.getElementById('housing-robrun')?.scrollIntoView(); }}>ROB RUN findings</a>
        <a href="#housing-clay" onClick={(event) => { event.preventDefault(); document.getElementById('housing-clay')?.scrollIntoView(); }}>Clay's structure</a>
        <a href="#housing-questions" onClick={(event) => { event.preventDefault(); document.getElementById('housing-questions')?.scrollIntoView(); }}>Open questions</a>
      </nav>

      <section className="panel block" id="housing-robrun">
        <header className="panel-h">
          <div>
            <h2>What ROB RUN actually does</h2>
            <p className="live-note">Facts only, each with its sources. Proposals for Clay's game are further down.</p>
          </div>
        </header>
        <AutoTextarea
          rows={4}
          aria-label="ROB RUN structure"
          value={housing.robRunStructure}
          onChange={(event) => patch({ robRunStructure: event.target.value }, false)}
        />

        <h3>Findings</h3>
        <div className="mini" role="group" aria-label="Filter findings by confidence">
          <button type="button" aria-pressed={filter === 'all'} className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>
            All {housing.findings.length}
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
            const index = housing.findings.findIndex((entry) => entry.id === item.id);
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
                  rows={2}
                  aria-label="Finding"
                  value={item.fact}
                  placeholder="What was found"
                  onChange={(event) => setFinding(item.id, { fact: event.target.value }, false)}
                />
                <AutoTextarea
                  rows={2}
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
                <Controls list={housing.findings} index={index} onChange={(next) => patch({ findings: next }, true)} />
              </article>
            );
          })}
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setFilter('all');
            patch({ findings: [...housing.findings, { id: nid(), topic: '', confidence: 'unverified', fact: '', sources: '' }] }, true);
          }}
        >
          Add a finding
        </button>

        <h3>Not in ROB RUN</h3>
        <ItemList
          items={housing.notInRobRun}
          onChange={(items, immediate) => patch({ notInRobRun: items }, immediate)}
          placeholder="Something ROB RUN does not have"
          addLabel="Add a missing concept"
        />
      </section>

      <section className="panel block" id="housing-clay">
        <header className="panel-h">
          <div>
            <h2>Clay's structure</h2>
            <p className="live-note">{mapped} rules copy ROB RUN and {housing.clayRules.length - mapped} are proposals. Proposals are not decisions.</p>
          </div>
        </header>

        <h3>5 districts</h3>
        <div className="district-grid">
          {housing.clayDistricts.map((district, index) => (
            <article className="card" key={district.id}>
              <div className="card-top">
                <input
                  aria-label="District name"
                  value={district.name}
                  placeholder="District name"
                  onChange={(event) => setDistrict(district.id, { name: event.target.value }, false)}
                />
                <input
                  aria-label="District tier"
                  value={district.tier}
                  placeholder="Tier"
                  onChange={(event) => setDistrict(district.id, { tier: event.target.value }, false)}
                />
              </div>
              <AutoTextarea
                rows={2}
                aria-label="District note"
                value={district.note}
                placeholder="Note"
                onChange={(event) => setDistrict(district.id, { note: event.target.value }, false)}
              />
              <Controls list={housing.clayDistricts} index={index} onChange={(next) => patch({ clayDistricts: next }, true)} />
            </article>
          ))}
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => patch({ clayDistricts: [...housing.clayDistricts, { id: nid(), name: '', tier: '', note: '' }] }, true)}
        >
          Add a district
        </button>

        <h3>Hex plots, houses and rules</h3>
        <div className="stack">
          {housing.clayRules.map((rule, index) => (
            <article className={`card rule basis-${rule.basis}`} key={rule.id}>
              <div className="card-top">
                <AutoTextarea
                  rows={1}
                  aria-label="Rule label"
                  value={rule.label}
                  placeholder="Rule"
                  onChange={(event) => setRule(rule.id, { label: event.target.value }, false)}
                />
                <select
                  aria-label="Rule basis"
                  value={rule.basis}
                  onChange={(event) => setRule(rule.id, { basis: event.target.value as HousingRule['basis'] }, true)}
                >
                  <option value="mapped">Matches ROB RUN</option>
                  <option value="proposal">Proposal</option>
                </select>
              </div>
              <AutoTextarea
                rows={2}
                aria-label="Rule"
                value={rule.text}
                placeholder="How it works"
                onChange={(event) => setRule(rule.id, { text: event.target.value }, false)}
              />
              <Controls list={housing.clayRules} index={index} onChange={(next) => patch({ clayRules: next }, true)} />
            </article>
          ))}
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => patch({ clayRules: [...housing.clayRules, { id: nid(), label: '', basis: 'proposal', text: '' }] }, true)}
        >
          Add a rule
        </button>
      </section>

      <section className="panel block" id="housing-questions">
        <header className="panel-h">
          <h2>Open questions</h2>
        </header>
        <ItemList
          items={housing.openQuestions}
          onChange={(items, immediate) => patch({ openQuestions: items }, immediate)}
          placeholder="An open question"
          addLabel="Add a question"
          numbered
        />
      </section>

      <div className="split">
        <label className="field">
          <span>Main source</span>
          <input aria-label="Source" value={housing.source} onChange={(event) => patch({ source: event.target.value }, false)} />
          {/^https?:\/\//.test(housing.source.trim()) && (
            <a className="texty" href={housing.source.trim()} target="_blank" rel="noreferrer">Open the source</a>
          )}
        </label>
        <label className="field">
          <span>Checked {housing.sourceChecked ? `(${prettyDate(housing.sourceChecked)})` : ''}</span>
          <input
            type="date"
            aria-label="Source checked"
            value={housing.sourceChecked}
            onChange={(event) => patch({ sourceChecked: event.target.value }, true)}
          />
        </label>
      </div>
    </div>
  );
}
