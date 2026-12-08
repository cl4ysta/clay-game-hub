import { useEffect, type ReactNode } from 'react';
import { logout } from '../api';

export const NAV = [
  { group: 'Hub', id: 'overview', label: 'Overview' },
  { group: 'Hub', id: 'design', label: 'Design sheet' },
  { group: 'Game', id: 'features', label: 'Features' },
  { group: 'Game', id: 'ideas', label: 'Ideas' },
  { group: 'Game', id: 'goals', label: 'Goals' },
  { group: 'Game', id: 'plans', label: 'Plans' },
  { group: 'Game', id: 'housing', label: 'District & Housing Structure' },
  { group: 'Game', id: 'robrunloop', label: 'ROB RUN Gameplay Loop' },
  { group: 'Game', id: 'robrunconflict', label: 'ROB RUN Conflict & Control' },
  { group: 'Production', id: 'roadmap', label: 'Roadmap' },
  { group: 'Production', id: 'timeline', label: 'Timeline' },
  { group: 'Production', id: 'decisions', label: 'Decisions' },
  { group: 'Production', id: 'wipes', label: 'Wipe schedule' },
  { group: 'Production', id: 'questions', label: 'Questions' },
  { group: 'Studio', id: 'budget', label: 'Budget' },
  { group: 'Studio', id: 'workflow', label: 'Workflow' },
  { group: 'Studio', id: 'content', label: 'Content policy' },
] as const;

export type RouteId = (typeof NAV)[number]['id'];

export function readRoute(): RouteId {
  const id = window.location.hash.replace(/^#\/?/, '');
  const match = NAV.find((item) => item.id === id);
  return match ? match.id : 'overview';
}

export function Shell({
  route,
  title,
  gameName,
  status,
  error,
  onNavigate,
  onRetry,
  onLock,
  open,
  menuOpen,
  setMenuOpen,
  children,
}: {
  route: RouteId;
  title: string;
  gameName: string;
  status: 'saved' | 'saving' | 'error';
  error: string | null;
  onNavigate: (id: RouteId) => void;
  onRetry: () => void;
  onLock: () => void;
  open: boolean;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  children: ReactNode;
}) {
  const groups = [...new Set(NAV.map((item) => item.group))];
  const statusLabel = status === 'saving' ? 'Saving' : status === 'error' ? 'Not saved' : 'Saved';

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen, setMenuOpen]);

  async function lock() {
    await logout();
    onLock();
  }

  return (
    <div className="app">
      <a className="skip" href="#content">Skip to content</a>
      <header className="topbar">
        <button type="button" className="btn menu-btn" aria-expanded={menuOpen} aria-controls="sections-drawer" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? 'Close' : 'Menu'}
        </button>
        <div className="topbar-brand">
          <strong>{gameName}</strong>
          <span className="topbar-status">working title, subject to change</span>
        </div>
        <span className="sr-only">{title}</span>
        <span className={`sync sync-${status}`}><span className="sync-dot" aria-hidden="true" />{statusLabel}</span>
      </header>
      {menuOpen && <button type="button" className="scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`} id="sections-drawer">
        <button type="button" className="btn drawer-close" onClick={() => setMenuOpen(false)}>Close menu</button>
        <div className="mark">
          <span className="mark-dot" aria-hidden="true" />
          <div>
            <strong>{gameName}</strong>
            <em>working title, subject to change</em>
          </div>
        </div>
        <nav className="nav" aria-label="Sections">
          {groups.map((group) => (
            <div className="nav-group" key={group}>
              <p>{group}</p>
              {NAV.filter((item) => item.group === group).map((item) => (
                <button
                  type="button"
                  key={item.id}
                  aria-current={route === item.id ? 'page' : undefined}
                  onClick={() => onNavigate(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="side-foot">
          <p className={`sync sync-${status}`}>
            <span className="sync-dot" aria-hidden="true" />
            <span>{statusLabel}</span>
          </p>
          <p className="sr-only" aria-live="polite">{error ? error : statusLabel}</p>
          {status === 'error' && (
            <button type="button" className="btn" onClick={onRetry}>Retry save</button>
          )}
          {!open && <button type="button" className="btn" onClick={() => void lock()}>Lock</button>}
        </div>
      </aside>
      <main className="main" id="content">
        {error && (
          <div className="banner" role="alert">
            <span>{error}</span>
            <button type="button" className="btn" onClick={onRetry}>Retry</button>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
