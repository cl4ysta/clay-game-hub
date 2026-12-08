import type { Hub, Section } from './types';

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path: string, init?: RequestInit): Promise<unknown> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  const response = await fetch(path, { ...init, headers, credentials: 'same-origin' });
  if (response.status === 204) return null;
  const data = (await response.json().catch(() => ({}))) as { error?: string };
  if (!response.ok) throw new ApiError(response.status, data.error || 'The request failed.');
  return data;
}

export function login(passphrase: string) {
  return request('/api/session', { method: 'POST', body: JSON.stringify({ passphrase }) });
}

export function logout() {
  return request('/api/logout', { method: 'POST' });
}

export function session() {
  return request('/api/session') as Promise<{ ok: boolean; open?: boolean }>;
}

export function getHub() {
  return request('/api/hub') as Promise<Hub>;
}

export function putSection(section: Section, body: unknown) {
  return request(`/api/hub/${section}`, { method: 'PUT', body: JSON.stringify(body) }) as Promise<Hub>;
}
