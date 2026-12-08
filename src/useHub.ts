import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, getHub, putSection } from './api';
import { copySection, sectionPayload } from './sections';
import type { Hub, Section } from './types';

type SaveStatus = 'saved' | 'saving' | 'error';

export function useHub(onUnauthorized: () => void) {
  const [hub, setHub] = useState<Hub | null>(null);
  const [status, setStatus] = useState<SaveStatus>('saved');
  const [error, setError] = useState<string | null>(null);
  const hubRef = useRef<Hub | null>(null);
  const pending = useRef(new Set<Section>());
  const held = useRef(new Set<Section>());
  const timers = useRef<Record<string, number>>({});
  const tail = useRef(Promise.resolve());
  const refreshGen = useRef(0);
  const unauth = useRef(onUnauthorized);
  unauth.current = onUnauthorized;

  const setBoth = useCallback((next: Hub) => {
    hubRef.current = next;
    setHub(next);
  }, []);

  const refresh = useCallback(async () => {
    const gen = ++refreshGen.current;
    try {
      const next = await getHub();
      if (gen !== refreshGen.current) return;
      const local = hubRef.current;
      if (!local) {
        setBoth(next);
        return;
      }
      if (Date.parse(next.updatedAt) < Date.parse(local.updatedAt)) return;
      const keep = new Set<Section>([...pending.current, ...held.current]);
      const merged: Hub = { ...next };
      for (const section of keep) copySection(merged, local, section);
      setBoth(merged);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) unauth.current();
    }
  }, [setBoth]);

  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;

  const enqueue = useCallback((section: Section) => {
    tail.current = tail.current.then(() => persist(section), () => persist(section));
  }, []);

  async function persist(section: Section) {
    const current = hubRef.current;
    if (!current) return;
    const body = sectionPayload(current, section);
    const snapshot = JSON.stringify(body);
    setStatus('saving');
    setError(null);
    try {
      const saved = await putSection(section, body);
      const latest = hubRef.current;
      if (!latest) return;
      if (JSON.stringify(sectionPayload(latest, section)) !== snapshot) {
        enqueue(section);
        return;
      }
      pending.current.delete(section);
      const keep = new Set<Section>([...pending.current, ...held.current]);
      const merged: Hub = { ...saved };
      for (const key of keep) copySection(merged, latest, key);
      setBoth(merged);
      if (pending.current.size === 0) setStatus('saved');
    } catch (err) {
      setStatus('error');
      setError(err instanceof ApiError ? err.message : 'Could not save.');
    }
  }

  const edit = useCallback((section: Section, recipe: (hub: Hub) => Hub, immediate = false) => {
    const current = hubRef.current;
    if (!current) return;
    setBoth(recipe(current));
    pending.current.add(section);
    window.clearTimeout(timers.current[section]);
    if (immediate) enqueue(section);
    else timers.current[section] = window.setTimeout(() => enqueue(section), 450);
  }, [enqueue, setBoth]);

  const hold = useCallback((section: Section) => {
    held.current.add(section);
  }, []);

  const release = useCallback((section: Section) => {
    held.current.delete(section);
    if (!pending.current.has(section)) void refreshRef.current();
  }, []);

  const retry = useCallback(() => {
    for (const section of pending.current) enqueue(section);
  }, [enqueue]);

  useEffect(() => {
    let cancel = false;
    getHub()
      .then((next) => {
        if (!cancel) setBoth(next);
      })
      .catch((err: unknown) => {
        if (cancel) return;
        if (err instanceof ApiError && err.status === 401) unauth.current();
        else setError(err instanceof Error ? err.message : 'Could not load the hub.');
      });
    const interval = window.setInterval(() => {
      if (!document.hidden) void refreshRef.current();
    }, 4000);
    return () => {
      cancel = true;
      window.clearInterval(interval);
    };
  }, [setBoth]);

  return { hub, status, error, edit, hold, release, retry, reload: refresh };
}
