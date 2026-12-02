import { useEffect, useState } from 'react';
import { api, token } from './api.js';
import Login from './Login.jsx';
import List from './List.jsx';
import Editor from './Editor.jsx';
import Profile from './Profile.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!token.get());
  const [view, setView] = useState({ name: 'list' });

  useEffect(() => {
    if (token.get()) api('/me').then(setUser).catch(() => {}).finally(() => setReady(true));
  }, []);

  const signOut = () => { token.set(null); setUser(null); setView({ name: 'list' }); };
  if (!ready) return <p className="center">Loading…</p>;
  if (!user) return <Login onAuth={({ token: t, user: u }) => { token.set(t); setUser(u); }} />;

  const tab = (name, label) => (
    <button className={'tab' + (view.name === name ? ' on' : '')} onClick={() => setView({ name })}>{label}</button>
  );
  return (
    <>
      <header className="bar">
        <div className="brand"><span className="mark sm">℞</span>Prescription writer</div>
        <nav className="tabs">
          {tab('list', 'Prescriptions')}
          {tab('profile', 'Clinic profile')}
        </nav>
        <div className="acts">
          <button className="pri" onClick={() => setView({ name: 'edit', id: null })}>New prescription</button>
          <button onClick={signOut}>Sign out</button>
        </div>
      </header>
      <main>
        {view.name === 'list' && <List onOpen={(id) => setView({ name: 'edit', id })} />}
        {view.name === 'edit' && <Editor key={view.id || 'new'} id={view.id} user={user} onDone={() => setView({ name: 'list' })} />}
        {view.name === 'profile' && <Profile user={user} onSaved={setUser} />}
      </main>
    </>
  );
}
