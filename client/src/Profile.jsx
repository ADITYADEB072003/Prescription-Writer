import { useState } from 'react';
import { api } from './api.js';
import SignaturePad from './SignaturePad.jsx';

const FIELDS = [['name', 'Doctor name'], ['qualification', 'Qualification'], ['regNo', 'Registration no.'],
  ['clinicPhone', 'Clinic phone'], ['clinicName', 'Clinic name', true], ['clinicAddress', 'Clinic address', true]];

export default function Profile({ user, onSaved }) {
  const [f, setF] = useState(user);
  const [msg, setMsg] = useState(null);

  async function save(e) {
    e.preventDefault();
    try { onSaved(await api('/me', 'PUT', f)); setMsg({ ok: true, t: 'Profile saved.' }); }
    catch (x) { setMsg({ ok: false, t: x.message }); }
  }
  return (
    <form className="card profile" onSubmit={save}>
      <h1>Clinic profile</h1>
      <p className="muted">These details and your signature appear on every prescription.</p>
      <div className="grid2">
        {FIELDS.map(([k, label, full]) => (
          <label key={k} className={full ? 'full' : ''}>{label}
            <input value={f[k] || ''} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>
        ))}
      </div>
      <h2>Signature</h2>
      <SignaturePad value={f.signature} onChange={(s) => setF({ ...f, signature: s })} />
      {msg && <p role="status" className={msg.ok ? 'ok' : 'err'}>{msg.t}</p>}
      <button className="pri">Save profile</button>
    </form>
  );
}
