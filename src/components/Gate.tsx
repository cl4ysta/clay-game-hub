import { useState, type FormEvent } from 'react';
import { ApiError, login } from '../api';

export function Gate({ onUnlock }: { onUnlock: () => void }) {
  const [value, setValue] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(value);
      onUnlock();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not reach the hub.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="gate">
      <form className="gate-card" onSubmit={submit}>
        <div className="mark">
          <span className="mark-dot" aria-hidden="true" />
          <div>
            <strong>Black Draw</strong>
            <em>working title, subject to change</em>
          </div>
        </div>
        <h1>Unlock the hub</h1>
        <p className="deck">A private page for Clay and the assistant. The passphrase lives on the server.</p>
        <label className="field">
          <span>Passphrase</span>
          <input
            type={show ? 'text' : 'password'}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            autoFocus
            autoComplete="current-password"
            required
          />
        </label>
        <div className="gate-actions">
          <button type="button" className="btn" onClick={() => setShow((current) => !current)}>
            {show ? 'Hide' : 'Show'}
          </button>
          <button type="submit" className="btn primary" disabled={busy || value.length === 0}>
            {busy ? 'Checking…' : 'Unlock'}
          </button>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
      </form>
    </main>
  );
}

export function Splash({ title, body }: { title: string; body?: string }) {
  return (
    <main className="gate">
      <div className="gate-card splash">
        <div className="mark">
          <span className="mark-dot" aria-hidden="true" />
          <div>
            <strong>Black Draw</strong>
            <em>working title, subject to change</em>
          </div>
        </div>
        <h1>{title}</h1>
        {body && <p className="deck">{body}</p>}
      </div>
    </main>
  );
}
