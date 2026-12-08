import { useEffect, useRef, useState, type ChangeEvent, type FocusEvent, type KeyboardEvent, type ReactNode, type RefObject, type TextareaHTMLAttributes } from 'react';
import { nid } from '../format';
import type { IdItem, Section } from '../types';

export function sectionFocus(
  section: Section,
  hold: (section: Section) => void,
  release: (section: Section) => void,
) {
  return {
    onFocus: () => hold(section),
    onBlur: (event: FocusEvent<HTMLElement>) => {
      const next = event.relatedTarget;
      if (!(next instanceof Node) || !event.currentTarget.contains(next)) release(section);
    },
  };
}

function grow(element: HTMLTextAreaElement) {
  element.style.height = 'auto';
  element.style.height = `${element.scrollHeight}px`;
}

export function AutoTextarea({ onFocus, onChange, value, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (ref.current) grow(ref.current);
  }, [value]);
  return (
    <textarea
      {...props}
      ref={ref}
      value={value}
      onFocus={(event) => {
        grow(event.currentTarget);
        onFocus?.(event);
      }}
      onChange={(event) => {
        grow(event.currentTarget);
        onChange?.(event);
      }}
    />
  );
}

export function InlineText({
  value,
  onChange,
  multiline = false,
  className = '',
  label,
  placeholder = 'Empty. Click to add.',
}: {
  value: string;
  onChange: (value: string, immediate: boolean) => void;
  multiline?: boolean;
  className?: string;
  label: string;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const initial = useRef(value);
  const ref = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!open) setDraft(value);
  }, [open, value]);

  useEffect(() => {
    const node = ref.current;
    if (!open || !node) return;
    node.focus();
    if (node instanceof HTMLTextAreaElement) grow(node);
  }, [open]);

  if (!open) {
    return (
      <button type="button" className={`inline ${className}`.trim()} onClick={() => {
        initial.current = value;
        setDraft(value);
        setOpen(true);
      }} aria-label={`Edit ${label}`}>
        {value.trim() ? value : <span className="placeholder">{placeholder}</span>}
      </button>
    );
  }

  function commit(next: string, immediate: boolean) {
    setDraft(next);
    onChange(next, immediate);
  }

  const events = {
    value: draft,
    'aria-label': label,
    placeholder,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      commit(event.target.value, false);
      if (event.target instanceof HTMLTextAreaElement) grow(event.target);
    },
    onBlur: () => {
      if (draft !== initial.current) onChange(draft, true);
      setOpen(false);
    },
    onKeyDown: (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (event.key === 'Escape') {
        setDraft(initial.current);
        onChange(initial.current, true);
        setOpen(false);
      }
      if (event.key === 'Enter' && !multiline) {
        event.preventDefault();
        event.currentTarget.blur();
      }
    },
  };

  return multiline ? (
    <textarea {...events} ref={ref as RefObject<HTMLTextAreaElement>} className={className} rows={4} />
  ) : (
    <input {...events} ref={ref as RefObject<HTMLInputElement>} className={className} />
  );
}

export function ItemList({
  items,
  onChange,
  placeholder,
  addLabel,
  numbered = false,
}: {
  items: IdItem[];
  onChange: (items: IdItem[], immediate: boolean) => void;
  placeholder: string;
  addLabel: string;
  numbered?: boolean;
}) {
  const [focusId, setFocusId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  useEffect(() => {
    if (!focusId) return;
    const node = document.getElementById(`row-${focusId}`);
    if (node instanceof HTMLTextAreaElement) {
      node.focus();
      grow(node);
    }
    setFocusId(null);
  }, [focusId]);

  function move(index: number, direction: number) {
    const next = items.slice();
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    const [row] = next.splice(index, 1);
    next.splice(target, 0, row);
    onChange(next, true);
  }

  return (
    <div className="list">
      {items.length === 0 && <p className="empty">Nothing here yet.</p>}
      {items.map((item, index) => (
        <div className="row" key={item.id}>
          {numbered && <span className="num-idx">{String(index + 1).padStart(2, '0')}</span>}
          <AutoTextarea
            id={`row-${item.id}`}
            rows={1}
            value={item.text}
            placeholder={placeholder}
            aria-label={`${addLabel} ${index + 1}`}
            onChange={(event) => {
              const text = event.target.value;
              onChange(items.map((entry) => (entry.id === item.id ? { ...entry, text } : entry)), false);
            }}
          />
          <div className="row-actions">
            <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move up">Up</button>
            <button type="button" onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label="Move down">Down</button>
            <button
              type="button"
              className={confirmId === item.id ? 'danger' : ''}
              onClick={() => {
                if (confirmId === item.id) {
                  onChange(items.filter((entry) => entry.id !== item.id), true);
                  setConfirmId(null);
                  return;
                }
                setConfirmId(item.id);
                window.setTimeout(() => setConfirmId((current) => (current === item.id ? null : current)), 2500);
              }}
            >
              {confirmId === item.id ? 'Confirm' : 'Delete'}
            </button>
          </div>
        </div>
      ))}
      <button
        type="button"
        className="btn"
        onClick={() => {
          const id = nid();
          onChange([...items, { id, text: '' }], true);
          setFocusId(id);
        }}
      >
        {addLabel}
      </button>
    </div>
  );
}

export function TierBoard<K extends string>({
  value,
  tiers,
  onChange,
  addLabel = 'Add',
}: {
  value: Record<K, IdItem[]>;
  tiers: { id: K; label: string; hint: string; short?: string }[];
  onChange: (next: Record<K, IdItem[]>, immediate: boolean) => void;
  addLabel?: string;
}) {
  const drag = useRef<{ tier: K; index: number } | null>(null);
  const [over, setOver] = useState<{ tier: K; index: number } | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  useEffect(() => {
    if (!focusId) return;
    const node = document.getElementById(`row-${focusId}`);
    if (node instanceof HTMLTextAreaElement) {
      node.focus();
      grow(node);
    }
    setFocusId(null);
  }, [focusId]);

  function relocate(from: K, index: number, to: K, at: number) {
    const next = { ...value };
    (Object.keys(next) as K[]).forEach((key) => {
      next[key] = value[key].slice();
    });
    const [item] = next[from].splice(index, 1);
    if (!item) return;
    let insertAt = at;
    if (from === to && index < at) insertAt -= 1;
    insertAt = Math.max(0, Math.min(insertAt, next[to].length));
    next[to].splice(insertAt, 0, item);
    onChange(next, true);
  }

  return (
    <div className="tiers">
      {tiers.map((tier) => (
        <section
          className="panel tier"
          key={tier.id}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            const from = drag.current;
            drag.current = null;
            setOver(null);
            if (!from) return;
            relocate(from.tier, from.index, tier.id, value[tier.id].length);
          }}
        >
          <header className="panel-h">
            <div>
              <h2>{tier.label}</h2>
              <p className="lede">{tier.hint}</p>
            </div>
            <span className="idx">{value[tier.id].length}</span>
          </header>
          <div className="list">
            {value[tier.id].length === 0 && <p className="empty">Nothing in this tier.</p>}
            {value[tier.id].map((item, index) => (
              <div
                className={`row ${over?.tier === tier.id && over.index === index ? 'over' : ''}`}
                key={item.id}
                onDragOver={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  setOver({ tier: tier.id, index });
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  const from = drag.current;
                  drag.current = null;
                  setOver(null);
                  if (!from) return;
                  relocate(from.tier, from.index, tier.id, index);
                }}
              >
                <button
                  type="button"
                  className="handle"
                  draggable
                  aria-label="Drag to reorder"
                  onDragStart={(event) => {
                    drag.current = { tier: tier.id, index };
                    event.dataTransfer.effectAllowed = 'move';
                    event.dataTransfer.setData('text/plain', item.id);
                  }}
                  onDragEnd={() => {
                    drag.current = null;
                    setOver(null);
                  }}
                />
                <AutoTextarea
                  id={`row-${item.id}`}
                  rows={1}
                  value={item.text}
                  aria-label={`${tier.label} item ${index + 1}`}
                  onChange={(event) => {
                    const text = event.target.value;
                    const next = { ...value, [tier.id]: value[tier.id].map((entry) => (entry.id === item.id ? { ...entry, text } : entry)) };
                    onChange(next, false);
                  }}
                />
                <div className="row-actions">
                  <select
                    aria-label={`Move ${tier.label} item ${index + 1}`}
                    value={tier.id}
                    onChange={(event) => {
                      const destination = event.target.value as K;
                      if (destination !== tier.id) relocate(tier.id, index, destination, value[destination].length);
                    }}
                  >
                    {tiers.map((option) => (
                      <option key={option.id} value={option.id}>{option.short ?? option.label}</option>
                    ))}
                  </select>
                  <button type="button" onClick={() => relocate(tier.id, index, tier.id, index - 1)} disabled={index === 0} aria-label="Move up">Up</button>
                  <button type="button" onClick={() => relocate(tier.id, index, tier.id, index + 1)} disabled={index === value[tier.id].length - 1} aria-label="Move down">Down</button>
                  <button
                    type="button"
                    className={confirmId === item.id ? 'danger' : ''}
                    onClick={() => {
                      if (confirmId === item.id) {
                        onChange({ ...value, [tier.id]: value[tier.id].filter((entry) => entry.id !== item.id) }, true);
                        setConfirmId(null);
                        return;
                      }
                      setConfirmId(item.id);
                      window.setTimeout(() => setConfirmId((current) => (current === item.id ? null : current)), 2500);
                    }}
                  >
                    {confirmId === item.id ? 'Confirm' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              className="btn"
              onClick={() => {
                const id = nid();
                onChange({ ...value, [tier.id]: [...value[tier.id], { id, text: '' }] }, true);
                setFocusId(id);
              }}
            >
              {addLabel}
            </button>
          </div>
        </section>
      ))}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
