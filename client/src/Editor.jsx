import { useEffect, useState } from 'react';
import { api } from './api.js';

const FORMS = ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Ointment', 'Drops', 'Other'];
const FREQS = ['Once daily', 'Twice daily (1-0-1)', 'Three times daily (1-1-1)', 'Four times daily', 'At bedtime', 'Every 8 hours', 'As needed (SOS)'];
const today = () => new Date().toISOString().slice(0, 10);
const blank = () => ({ patient: { name: '', age: '', sex: '', weight: '', allergy: '' }, date: today(), diagnosis: '',
  medicines: [{ name: '' }], advice: '', followUp: '' });

export default function Editor({ id, user, onDone }) {
  const [rx, setRx] = useState(id ? null : blank());
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (id) api('/prescriptions/' + id).then((d) => setRx({ ...d, date: d.date.slice(0, 10) })).catch((e) => setMsg(e.message));
  }, [id]);
  if (!rx) return <p className="center">{msg || 'Loading…'}</p>;

  const set = (k) => (e) => setRx({ ...rx, [k]: e.target.value });
  const setP = (k) => (e) => setRx({ ...rx, patient: { ...rx.patient, [k]: e.target.value } });
  const setM = (i, k, v) => setRx({ ...rx, medicines: rx.medicines.map((m, j) => (j === i ? { ...m, [k]: v } : m)) });

  async function save() {
    setMsg('');
    const body = { ...rx, medicines: rx.medicines.filter((m) => m.name?.trim()) };
    try {
      if (id) await api('/prescriptions/' + id, 'PUT', body);
      else await api('/prescriptions', 'POST', body);
      onDone();
    } catch (x) { setMsg(x.message); }
  }

  const meds = rx.medicines.filter((m) => m.name?.trim());
  return (
    <div className="split">
      <div className="form">
        <fieldset><legend>Patient</legend>
          <label className="full">Name<input value={rx.patient.name} onChange={setP('name')} required /></label>
          <label>Age<input value={rx.patient.age || ''} onChange={setP('age')} placeholder="34 y" /></label>
          <label>Sex<select value={rx.patient.sex || ''} onChange={setP('sex')}><option value="">Select</option><option>Female</option><option>Male</option><option>Other</option></select></label>
          <label>Weight<input value={rx.patient.weight || ''} onChange={setP('weight')} placeholder="62 kg" /></label>
          <label>Date<input type="date" value={rx.date} onChange={set('date')} /></label>
          <label className="full">Known drug allergies<input value={rx.patient.allergy || ''} onChange={setP('allergy')} placeholder="None reported" /></label>
          <label className="full">Diagnosis<input value={rx.diagnosis} onChange={set('diagnosis')} /></label>
        </fieldset>
        <fieldset><legend>Medicines</legend>
          {rx.medicines.map((m, i) => (
            <div className="med full" key={i}>
              <label className="full">Medicine<input value={m.name || ''} onChange={(e) => setM(i, 'name', e.target.value)} /></label>
              <label>Strength<input value={m.strength || ''} onChange={(e) => setM(i, 'strength', e.target.value)} placeholder="500 mg" /></label>
              <label>Form<select value={m.form || ''} onChange={(e) => setM(i, 'form', e.target.value)}><option value="">Select</option>{FORMS.map((x) => <option key={x}>{x}</option>)}</select></label>
              <label>Dose<input value={m.dose || ''} onChange={(e) => setM(i, 'dose', e.target.value)} placeholder="1 tablet" /></label>
              <label>Frequency<input list="freqs" value={m.freq || ''} onChange={(e) => setM(i, 'freq', e.target.value)} /></label>
              <label>Duration<input value={m.duration || ''} onChange={(e) => setM(i, 'duration', e.target.value)} placeholder="5 days" /></label>
              <label>Instructions<input value={m.notes || ''} onChange={(e) => setM(i, 'notes', e.target.value)} placeholder="After food" /></label>
              <button type="button" className="rm" onClick={() => setRx({ ...rx, medicines: rx.medicines.filter((_, j) => j !== i) })}>Remove medicine</button>
            </div>
          ))}
          <datalist id="freqs">{FREQS.map((x) => <option key={x} value={x} />)}</datalist>
          <button type="button" className="full" onClick={() => setRx({ ...rx, medicines: [...rx.medicines, { name: '' }] })}>Add medicine</button>
        </fieldset>
        <fieldset><legend>Advice and follow-up</legend>
          <label className="full">Advice<textarea value={rx.advice} onChange={set('advice')} /></label>
          <label className="full">Follow-up<input value={rx.followUp} onChange={set('followUp')} placeholder="Review after 5 days" /></label>
        </fieldset>
        {msg && <p className="err" role="alert">{msg}</p>}
        <div className="acts"><button className="pri" onClick={save}>{id ? 'Save changes' : 'Save prescription'}</button>
          <button onClick={() => window.print()}>Print or save as PDF</button><button onClick={onDone}>Cancel</button></div>
      </div>

      <div className="sheetbox"><div className="sheet">
        <div className="lh">
          <div><div className="c">{user.clinicName || 'Clinic name'}</div><small>{user.clinicAddress}</small>{user.clinicPhone && <small>Phone: {user.clinicPhone}</small>}</div>
          <div className="d"><b>Dr. {user.name.replace(/^dr\.?\s*/i, '')}</b><small>{user.qualification}</small>{user.regNo && <small>Reg. no. {user.regNo}</small>}</div>
        </div>
        <div className="pt">
          <div><span>Patient </span><b>{rx.patient.name || '—'}</b></div><div><span>Age </span><b>{rx.patient.age || '—'}</b></div>
          <div><span>Sex </span><b>{rx.patient.sex || '—'}</b></div>
          <div><span>Date </span><b>{rx.date ? new Date(rx.date + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}</b></div>
          {rx.patient.weight && <div className="w">Weight: {rx.patient.weight}</div>}
          {rx.patient.allergy && <div className="w">Drug allergies: {rx.patient.allergy}</div>}
        </div>
        {rx.diagnosis && <div className="dx">Diagnosis: {rx.diagnosis}</div>}
        <div className="rx">℞</div>
        {meds.length ? <ol>{meds.map((m, i) => (
          <li key={i}><b>{[m.form, m.name, m.strength].filter(Boolean).join(' ')}</b>
            <div>{[m.dose, m.freq, m.duration && 'for ' + m.duration].filter(Boolean).join(', ')}</div>
            {m.notes && <i>{m.notes}</i>}</li>))}</ol> : <div className="empty">Add a medicine to see it here.</div>}
        {rx.advice.trim() && <div className="sec"><h3>Advice</h3><div style={{ whiteSpace: 'pre-wrap' }}>{rx.advice}</div></div>}
        {rx.followUp.trim() && <div className="sec"><h3>Follow-up</h3><div>{rx.followUp}</div></div>}
        <div className="sp" />
        <div className="sig">{user.signature && <img src={user.signature} alt="Doctor’s signature" />}<div>Doctor’s signature</div></div>
        <div className="foot">Valid only with the doctor’s signature</div>
      </div></div>
    </div>
  );
}
