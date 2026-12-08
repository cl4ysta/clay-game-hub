import { useEffect, useState } from 'react';
import { Budget } from './components/Budget';
import { ContentPolicy } from './components/ContentPolicy';
import { Decisions } from './components/Decisions';
import { DesignSheet } from './components/DesignSheet';
import { Features } from './components/Features';
import { Gate, Splash } from './components/Gate';
import { Goals } from './components/Goals';
import { Housing } from './components/Housing';
import { Ideas } from './components/Ideas';
import { Overview } from './components/Overview';
import { Plans } from './components/Plans';
import { Questions } from './components/Questions';
import { RobrunConflict } from './components/RobrunConflict';
import { RobrunLoop } from './components/RobrunLoop';
import { Roadmap } from './components/Roadmap';
import { NAV, Shell, readRoute, type RouteId } from './components/Shell';
import { Timeline } from './components/Timeline';
import { Wipes } from './components/Wipes';
import { Workflow } from './components/Workflow';
import { session } from './api';
import { useHub } from './useHub';

export function App() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let cancel = false;
    session()
      .then((result) => {
        if (cancel) return;
        setOpen(Boolean(result.open));
        setAuthed(true);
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
  return <Studio open={open} onLock={() => setAuthed(false)} />;
}

function Studio({ open, onLock }: { open: boolean; onLock: () => void }) {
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
  if (route === 'housing') page = <Housing {...props} />;
  if (route === 'plans') page = <Plans {...props} />;
  if (route === 'robrunloop') page = <RobrunLoop {...props} />;
  if (route === 'robrunconflict') page = <RobrunConflict {...props} />;
  if (route === 'roadmap') page = <Roadmap {...props} />;
  if (route === 'timeline') page = <Timeline {...props} />;
  if (route === 'decisions') page = <Decisions {...props} />;
  if (route === 'wipes') page = <Wipes {...props} />;
  if (route === 'questions') page = <Questions {...props} />;
  if (route === 'budget') page = <Budget {...props} />;
  if (route === 'workflow') page = <Workflow {...props} />;
  if (route === 'content') page = <ContentPolicy {...props} />;

  return (
    <Shell
      route={route}
      title={title}
      gameName={hubState.hub.name}
      status={hubState.status}
      error={hubState.error}
      onNavigate={navigate}
      onRetry={hubState.retry}
      onLock={onLock}
      open={open}
      menuOpen={menuOpen}
      setMenuOpen={setMenuOpen}
    >
      {page}
    </Shell>
  );
}
