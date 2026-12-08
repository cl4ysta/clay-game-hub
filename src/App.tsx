import { useEffect, useState } from 'react';
import { Budget } from './components/Budget';
import { Decisions } from './components/Decisions';
import { DesignSheet } from './components/DesignSheet';
import { Features } from './components/Features';
import { Gate, Splash } from './components/Gate';
import { Goals } from './components/Goals';
import { Ideas } from './components/Ideas';
import { Overview } from './components/Overview';
import { Plans } from './components/Plans';
import { Questions } from './components/Questions';
import { NAV, Shell, readRoute, type RouteId } from './components/Shell';
import { Timeline } from './components/Timeline';
import { Workflow } from './components/Workflow';
import { session } from './api';
import { useHub } from './useHub';

export function App() {
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    let cancel = false;
    session()
      .then(() => {
        if (!cancel) setAuthed(true);
      })
      .catch(() => {
        if (!cancel) setAuthed(false);
      });
    return () => {
      cancel = true;
    };
  }, []);

  if (authed === null) return <Splash title="Loading the hub" />;
  if (!authed) return <Gate onUnlock={() => setAuthed(true)} />;
  return <Studio onLock={() => setAuthed(false)} />;
}

function Studio({ onLock }: { onLock: () => void }) {
  const hubState = useHub(onLock);
  const [route, setRoute] = useState<RouteId>(readRoute);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onHash = () => setRoute(readRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route]);

  useEffect(() => {
    if (!hubState.hub) return;
    document.title = `${hubState.hub.name} · Project hub`;
  }, [hubState.hub]);

  if (!hubState.hub && hubState.error) {
    return (
      <main className="gate">
        <div className="gate-card">
          <h1>Couldn't load the hub</h1>
          <p className="deck">{hubState.error}</p>
          <button type="button" className="btn primary" onClick={() => void hubState.reload()}>Try again</button>
        </div>
      </main>
    );
  }

  if (!hubState.hub) return <Splash title="Loading the hub" body="Fetching the shared notes." />;

  const props = {
    hub: hubState.hub,
    edit: hubState.edit,
    hold: hubState.hold,
    release: hubState.release,
    onJump: (id: string) => navigate(id as RouteId),
  };

  function navigate(id: RouteId) {
    if (window.location.hash !== `#/${id}`) window.location.hash = `#/${id}`;
    setRoute(id);
    setMenuOpen(false);
  }

  const title = NAV.find((item) => item.id === route)?.label ?? 'Overview';
  let page = <Overview {...props} />;
  if (route === 'design') page = <DesignSheet {...props} />;
  if (route === 'features') page = <Features {...props} />;
  if (route === 'ideas') page = <Ideas {...props} />;
  if (route === 'goals') page = <Goals {...props} />;
  if (route === 'plans') page = <Plans {...props} />;
  if (route === 'timeline') page = <Timeline {...props} />;
  if (route === 'decisions') page = <Decisions {...props} />;
  if (route === 'questions') page = <Questions {...props} />;
  if (route === 'budget') page = <Budget {...props} />;
  if (route === 'workflow') page = <Workflow {...props} />;

  return (
    <Shell
      route={route}
      title={title}
      status={hubState.status}
      error={hubState.error}
      onNavigate={navigate}
      onRetry={hubState.retry}
      onLock={onLock}
      menuOpen={menuOpen}
      setMenuOpen={setMenuOpen}
    >
      {page}
    </Shell>
  );
}
