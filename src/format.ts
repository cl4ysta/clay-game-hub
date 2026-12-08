import type { Decision } from './types';

export function money(value: number) {
  const cents = Math.round(Math.abs(value) * 100) % 100 !== 0;
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });
}

export function prettyDate(value: string) {
  if (!value) return 'No date';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function today() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function sortDecisions(list: Decision[]) {
  return [...list].sort((a, b) => {
    const left = a.date || '0000-00-00';
    const right = b.date || '0000-00-00';
    if (left !== right) return left < right ? 1 : -1;
    return (b.seq || 0) - (a.seq || 0);
  });
}

export function nid() {
  return crypto.randomUUID().replaceAll('-', '').slice(0, 12);
}
