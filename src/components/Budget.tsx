import { useState, type Dispatch, type SetStateAction } from 'react';
import { hiredEstimate, summarize } from '../finance';
import { money, nid, today } from '../format';
import type { BudgetItem, EditorProps, Freelancer, HireKind, HirePhase, Spend } from '../types';
import { sectionFocus } from './editors';

const KINDS: { id: HireKind; label: string }[] = [
  { id: 'hire', label: 'Hire' },
  { id: 'ai', label: 'AI' },
  { id: 'later', label: 'Later' },
];

function Freelancers({
  budget,
  confirmId,
  setConfirmId,
  update,
}: {
  budget: EditorProps['hub']['budget'];
  confirmId: string | null;
  setConfirmId: Dispatch<SetStateAction<string | null>>;
  update: (partial: Partial<EditorProps['hub']['budget']>, immediate: boolean) => void;
}) {
  const hired = hiredEstimate(budget.freelancers);
  const line = budget.items.find((item) => /freelancer/i.test(item.label));
  const matches = line != null && Math.round(line.amount * 100) === Math.round(hired * 100);

  function saveRows(freelancers: Freelancer[], immediate: boolean) {
    update({ freelancers }, immediate);
  }

  function savePhases(hirePhases: HirePhase[], immediate: boolean) {
    update({ hirePhases }, immediate);
  }

  return (
    <section className="panel">
      <header className="panel-h">
        <div>
          <h2>Freelancers</h2>
          <p className="lede">Estimates, not quotes. Hire rows should add up to the Freelancers planned line.</p>
        </div>
        <span className="idx">{money(hired)} hired</span>
      </header>
      {line == null && (
        <p className="banner" role="status">There is no planned line with Freelancers in the name.</p>
      )}
      {line != null && !matches && (
        <p className="banner" role="status">
          Hired estimates total {money(hired)}. The Freelancers planned line is {money(line.amount)}.
        </p>
      )}
      {line != null && matches && <p className="muted">Hired estimates match the Freelancers planned line, {money(line.amount)}.</p>}
      <div className="hire-phases">
        {budget.hirePhases.map((phase) => (
          <article className="phase-card" key={phase.id}>
            <input
              aria-label={`${phase.title || 'Phase'} title`}
              value={phase.title}
              placeholder="Phase"
              onChange={(event) => savePhases(budget.hirePhases.map((entry) => entry.id === phase.id ? { ...entry, title: event.target.value } : entry), false)}
            />
            <textarea
              rows={3}
              aria-label={`${phase.title || 'Phase'} detail`}
              value={phase.detail}
              placeholder="What this phase covers"
              onChange={(event) => savePhases(budget.hirePhases.map((entry) => entry.id === phase.id ? { ...entry, detail: event.target.value } : entry), false)}
            />
            <input
              inputMode="decimal"
              aria-label={`${phase.title || 'Phase'} estimate`}
              placeholder="Estimate"
              value={phase.amount == null ? '' : String(phase.amount)}
              onChange={(event) => {
                const raw = event.target.value;
                const amount = Number(raw);
                if (raw !== '' && (!Number.isFinite(amount) || amount < 0)) return;
                savePhases(budget.hirePhases.map((entry) => entry.id === phase.id ? { ...entry, amount: raw === '' ? null : amount } : entry), false);
              }}
            />
          </article>
        ))}
      </div>
      <div className="stack">
        {budget.freelancers.map((row, index) => (
          <article className="freelancer" key={row.id}>
            <div className="freelancer-top">
              <input
                aria-label={`Role ${index + 1}`}
                value={row.role}
                placeholder="Role"
                onChange={(event) => saveRows(budget.freelancers.map((entry) => entry.id === row.id ? { ...entry, role: event.target.value } : entry), false)}
              />
              <select
                aria-label={`Hire, AI, or later for ${row.role || 'row'}`}
                value={row.kind}
                onChange={(event) => saveRows(budget.freelancers.map((entry) => entry.id === row.id ? { ...entry, kind: event.target.value as HireKind } : entry), true)}
              >
                {KINDS.map((kind) => <option key={kind.id} value={kind.id}>{kind.label}</option>)}
              </select>
              <input
                inputMode="decimal"
                aria-label={`Estimated cost for ${row.role || 'row'}`}
                value={String(row.cost)}
                onChange={(event) => {
                  const amount = Number(event.target.value);
                  if (event.target.value !== '' && (!Number.isFinite(amount) || amount < 0)) return;
                  saveRows(budget.freelancers.map((entry) => entry.id === row.id ? { ...entry, cost: event.target.value === '' ? 0 : amount } : entry), false);
                }}
              />
              <input
                aria-label={`Phase for ${row.role || 'row'}`}
                value={row.phase}
                placeholder="Phase"
                onChange={(event) => saveRows(budget.freelancers.map((entry) => entry.id === row.id ? { ...entry, phase: event.target.value } : entry), false)}
              />
            </div>
            <textarea
              rows={2}
              aria-label={`Why ${row.role || 'this row'}`}
              value={row.why}
              placeholder="Why this person or tool"
              onChange={(event) => saveRows(budget.freelancers.map((entry) => entry.id === row.id ? { ...entry, why: event.target.value } : entry), false)}
            />
            <div className="row-actions">
              <button type="button" aria-label="Move up" disabled={index === 0} onClick={() => move(index, -1)}>Up</button>
              <button type="button" aria-label="Move down" disabled={index === budget.freelancers.length - 1} onClick={() => move(index, 1)}>Down</button>
              <button
                type="button"
                className={confirmId === row.id ? 'danger' : ''}
                onClick={() => {
                  if (confirmId === row.id) {
                    saveRows(budget.freelancers.filter((entry) => entry.id !== row.id), true);
                    setConfirmId(null);
                    return;
                  }
                  setConfirmId(row.id);
                  window.setTimeout(() => setConfirmId((current) => (current === row.id ? null : current)), 2500);
                }}
              >
                {confirmId === row.id ? 'Confirm' : 'Delete'}
              </button>
            </div>
          </article>
        ))}
      </div>
      <button
        type="button"
        className="btn"
        onClick={() => saveRows([...budget.freelancers, { id: nid(), role: '', kind: 'hire', why: '', cost: 0, phase: '' }], true)}
      >
        Add an estimate
      </button>
    </section>
  );

  function move(index: number, direction: number) {
    const freelancers = budget.freelancers.slice();
    const [row] = freelancers.splice(index, 1);
    freelancers.splice(index + direction, 0, row);
    saveRows(freelancers, true);
  }
}

export function Budget({ hub, edit, hold, release }: EditorProps) {
  const finance = summarize(hub.budget);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [spend, setSpend] = useState<Omit<Spend, 'id'>>({
    date: today(),
    item: '',
    category: '',
    amount: 0,
    against: 'reserve',
  });

  function update(partial: Partial<typeof hub.budget>, immediate: boolean) {
    edit('budget', (current) => ({ ...current, budget: { ...current.budget, ...partial } }), immediate);
  }

  const width = finance.total > 0 ? Math.min(100, Math.max(0, (finance.spent / finance.total) * 100)) : 0;
  const mark = finance.total > 0 ? Math.min(100, Math.max(0, (finance.planned / finance.total) * 100)) : 0;
  const categories = [...hub.budget.items.map((item) => item.label), 'Server hosting', 'Playtests', 'Other'];

  return (
    <div className="page" {...sectionFocus('budget', hold, release)}>
      <p className="kicker">Studio</p>
      <h1>Budget</h1>
      <p className="deck">
        Planned lines are the estimate. The ledger is money that has actually gone out.
        Left of the total is the whole budget minus everything spent.
        Left of the reserve is the unplanned reserve minus only the rows marked Against: Reserve.
      </p>

      <label className="field total-field">
        <span>Total budget</span>
        <input
          inputMode="decimal"
          aria-label="Total budget"
          value={String(hub.budget.total)}
          onChange={(event) => {
            const amount = Number(event.target.value);
            if (event.target.value === '' || (Number.isFinite(amount) && amount >= 0)) {
              update({ total: event.target.value === '' ? 0 : amount }, false);
            }
          }}
        />
      </label>

      <div className="stats">
        <article className="stat"><span>Planned</span><strong>{money(finance.planned)}</strong></article>
        <article className="stat"><span>Reserve</span><strong>{money(finance.reserve)}</strong></article>
        <article className="stat"><span>Spent</span><strong>{money(finance.spent)}</strong></article>
        <article className={`stat ${finance.leftTotal < 0 ? 'warn' : ''}`}><span>Left of total</span><strong>{money(finance.leftTotal)}</strong></article>
        <article className={`stat ${finance.leftReserve < 0 ? 'warn' : ''}`}><span>Left of reserve</span><strong>{money(finance.leftReserve)}</strong></article>
      </div>

      <div className="bar" aria-hidden="true">
        <span className="bar-fill" style={{ width: `${width}%` }} />
        <span className="bar-mark" style={{ left: `${mark}%` }} />
      </div>
      <p className="bar-key">The mark is planned spend. The fill is money already spent.</p>

      <label className="field">
        <span>Reserve note</span>
        <textarea
          rows={2}
          value={hub.budget.reserveNote}
          aria-label="Reserve note"
          onChange={(event) => update({ reserveNote: event.target.value }, false)}
        />
      </label>
      <label className="field">
        <span>Revenue note</span>
        <textarea
          rows={2}
          value={hub.budget.steamNote}
          aria-label="Revenue note"
          onChange={(event) => update({ steamNote: event.target.value }, false)}
        />
      </label>

      <section className="panel">
        <header className="panel-h">
          <div>
            <h2>Planned</h2>
            <p className="lede">Estimates. They do not change when you log a real payment.</p>
          </div>
        </header>
        <div className="stack">
          {hub.budget.items.map((item, index) => (
            <div className="row budget-row" key={item.id}>
              <input
                value={item.label}
                aria-label={`Planned item ${index + 1}`}
                placeholder="What is this for?"
                onChange={(event) => update({
                  items: hub.budget.items.map((entry) => entry.id === item.id ? { ...entry, label: event.target.value } : entry),
                }, false)}
              />
              <input
                inputMode="decimal"
                aria-label={`Amount for ${item.label || 'planned item'}`}
                value={String(item.amount)}
                onChange={(event) => {
                  const amount = Number(event.target.value);
                  if (event.target.value !== '' && (!Number.isFinite(amount) || amount < 0)) return;
                  update({
                    items: hub.budget.items.map((entry) => entry.id === item.id ? { ...entry, amount: event.target.value === '' ? 0 : amount } : entry),
                  }, false);
                }}
              />
              <div className="row-actions">
                <button type="button" aria-label="Move up" disabled={index === 0} onClick={() => moveItem(index, -1)}>Up</button>
                <button type="button" aria-label="Move down" disabled={index === hub.budget.items.length - 1} onClick={() => moveItem(index, 1)}>Down</button>
                <button type="button" className={confirmId === item.id ? 'danger' : ''} onClick={() => removeItem(item)}>
                  {confirmId === item.id ? 'Confirm' : 'Delete'}
                </button>
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => update({ items: [...hub.budget.items, { id: nid(), label: '', amount: 0 }] }, true)}
        >
          Add a planned line
        </button>
      </section>

      <Freelancers
        budget={hub.budget}
        confirmId={confirmId}
        setConfirmId={setConfirmId}
        update={update}
      />

      <section className="panel">
        <header className="panel-h">
          <div>
            <h2>Actual spend</h2>
            <p className="lede">Log a payment when money leaves. Mark it against the reserve or against the planned budget.</p>
          </div>
        </header>
        {hub.budget.spends.length === 0 && <p className="empty">Nothing spent yet.</p>}
        <div className="stack">
          {hub.budget.spends.map((row) => (
            <div className="ledger-row" key={row.id}>
              <input type="date" aria-label="Spend date" value={row.date} onChange={(event) => patchSpend(row.id, { date: event.target.value }, true)} />
              <input aria-label="Spend item" value={row.item} placeholder="What was bought" onChange={(event) => patchSpend(row.id, { item: event.target.value }, false)} />
              <input aria-label="Category" list="spend-categories" value={row.category} placeholder="Category" onChange={(event) => patchSpend(row.id, { category: event.target.value }, false)} />
              <input
                inputMode="decimal"
                aria-label="Spend amount"
                value={String(row.amount)}
                onChange={(event) => {
                  const amount = Number(event.target.value);
                  if (event.target.value !== '' && (!Number.isFinite(amount) || amount < 0)) return;
                  patchSpend(row.id, { amount: event.target.value === '' ? 0 : amount }, false);
                }}
              />
              <select aria-label="Counts against" value={row.against} onChange={(event) => patchSpend(row.id, { against: event.target.value as Spend['against'] }, true)}>
                <option value="reserve">Reserve</option>
                <option value="planned">Planned</option>
              </select>
              <button type="button" className={confirmId === row.id ? 'danger' : ''} onClick={() => removeSpend(row)}>
                {confirmId === row.id ? 'Confirm' : 'Delete'}
              </button>
            </div>
          ))}
        </div>
        <form
          className="ledger-row add-spend"
          onSubmit={(event) => {
            event.preventDefault();
            if (!spend.item.trim()) return;
            update({ spends: [...hub.budget.spends, { ...spend, id: nid(), item: spend.item.trim(), category: spend.category.trim() }] }, true);
            setSpend({ date: today(), item: '', category: '', amount: 0, against: 'reserve' });
          }}
        >
          <input type="date" aria-label="New spend date" value={spend.date} onChange={(event) => setSpend({ ...spend, date: event.target.value })} />
          <input aria-label="New spend item" placeholder="Item" value={spend.item} onChange={(event) => setSpend({ ...spend, item: event.target.value })} />
          <input aria-label="New category" list="spend-categories" placeholder="Category" value={spend.category} onChange={(event) => setSpend({ ...spend, category: event.target.value })} />
          <input
            inputMode="decimal"
            aria-label="New amount"
            placeholder="0"
            value={spend.amount === 0 ? '' : String(spend.amount)}
            onChange={(event) => {
              const amount = Number(event.target.value);
              if (event.target.value !== '' && (!Number.isFinite(amount) || amount < 0)) return;
              setSpend({ ...spend, amount: event.target.value === '' ? 0 : amount });
            }}
          />
          <select aria-label="New row counts against" value={spend.against} onChange={(event) => setSpend({ ...spend, against: event.target.value as Spend['against'] })}>
            <option value="reserve">Reserve</option>
            <option value="planned">Planned</option>
          </select>
          <button type="submit" className="btn primary">Add</button>
        </form>
        <datalist id="spend-categories">
          {categories.map((category) => <option key={category} value={category} />)}
        </datalist>
      </section>
    </div>
  );

  function moveItem(index: number, direction: number) {
    const items = hub.budget.items.slice();
    const [row] = items.splice(index, 1);
    items.splice(index + direction, 0, row);
    update({ items }, true);
  }

  function removeItem(item: BudgetItem) {
    if (confirmId !== item.id) {
      setConfirmId(item.id);
      window.setTimeout(() => setConfirmId((current) => (current === item.id ? null : current)), 2500);
      return;
    }
    update({ items: hub.budget.items.filter((entry) => entry.id !== item.id) }, true);
    setConfirmId(null);
  }

  function patchSpend(id: string, partial: Partial<Spend>, immediate: boolean) {
    update({
      spends: hub.budget.spends.map((entry) => (entry.id === id ? { ...entry, ...partial } : entry)),
    }, immediate);
  }

  function removeSpend(row: Spend) {
    if (confirmId !== row.id) {
      setConfirmId(row.id);
      window.setTimeout(() => setConfirmId((current) => (current === row.id ? null : current)), 2500);
      return;
    }
    update({ spends: hub.budget.spends.filter((entry) => entry.id !== row.id) }, true);
    setConfirmId(null);
  }
}
