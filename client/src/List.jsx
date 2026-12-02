import { useEffect, useState } from 'react';
import { api } from './api.js';

const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const initials = (n) => n.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

export default function List({ onOpen }) {
  const [items, setItems] = useState(null);
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      api('/prescriptions?q=' + encodeURIComponent(q)).then(setItems).catch((e) => setErr(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  async function remove(id) {
    if (!confirm('Delete this prescription? This cannot be undone.')) return;
    await api('/prescriptions/' + id, 'DELETE');
    setItems(items.filter((x) => x._id !== id));
  }

  return (
    <section className="card">
      <div className="head"><h1>Prescriptions</h1>
        <input className="search" type="search" placeholder="Search by patient name" aria-label="Search by patient name"
          value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {err && <p className="err">{err}</p>}
      {items && !items.length && <p className="muted empty-state">{q ? 'No patient matches that name.' : 'No prescriptions yet. Select “New prescription” to write your first one.'}</p>}
      <ul className="rows">
        {(items || []).map((x) => (
          <li key={x._id}>
            <span className="avatar" aria-hidden="true">{initials(x.patient.name)}</span>
            <div className="grow">
              <strong>{x.patient.name}</strong>
              <span className="muted">{fmt(x.date)}{x.diagnosis ? ', ' + x.diagnosis : ''}</span>
            </div>
            <span className="chip">{x.medicines.length} medicine{x.medicines.length === 1 ? '' : 's'}</span>
            <div className="acts"><button onClick={() => onOpen(x._id)}>Open</button><button className="danger" onClick={() => remove(x._id)}>Delete</button></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
