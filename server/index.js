import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Rx } from './models.js';

const { MONGO_URI, JWT_SECRET, PORT = 5000, CLIENT_ORIGIN = 'http://localhost:5173' } = process.env;
if (!MONGO_URI || !JWT_SECRET) {
  console.error('Set MONGO_URI and JWT_SECRET in server/.env');
  process.exit(1);
}

const app = express();
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json({ limit: '500kb' }));

const sign = (u) => jwt.sign({ id: u._id }, JWT_SECRET, { expiresIn: '7d' });
const safe = (u) => { const o = u.toObject(); delete o.password; return o; };
const pick = (src, keys) => Object.fromEntries(keys.filter((k) => k in src).map((k) => [k, src[k]]));
const handle = (fn) => (req, res) => fn(req, res).catch((e) => {
  const bad = e.name === 'ValidationError' || e.name === 'CastError';
  if (!bad) console.error(e);
  res.status(bad ? 400 : 500).json({ error: bad ? e.message : 'Something went wrong on the server.' });
});

function auth(req, res, next) {
  const t = (req.headers.authorization || '').replace('Bearer ', '');
  try { req.uid = jwt.verify(t, JWT_SECRET).id; next(); }
  catch { res.status(401).json({ error: 'Your session ended. Sign in again.' }); }
}

// ---- auth ----
app.post('/api/auth/register', handle(async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !name || !password || password.length < 8)
    return res.status(400).json({ error: 'Enter your name, an email and a password of at least 8 characters.' });
  if (await User.findOne({ email: String(email).toLowerCase() }))
    return res.status(409).json({ error: 'An account with this email already exists.' });
  const user = await User.create({ email, name, password: await bcrypt.hash(password, 12) });
  res.status(201).json({ token: sign(user), user: safe(user) });
}));

app.post('/api/auth/login', handle(async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email || '').toLowerCase() });
  if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.password)))
    return res.status(401).json({ error: 'Email or password is incorrect.' });
  res.json({ token: sign(user), user: safe(user) });
}));

// ---- profile ----
app.get('/api/me', auth, handle(async (req, res) => {
  const user = await User.findById(req.uid);
  if (!user) return res.status(401).json({ error: 'Account not found.' });
  res.json(safe(user));
}));

app.put('/api/me', auth, handle(async (req, res) => {
  const fields = ['name', 'qualification', 'regNo', 'clinicName', 'clinicAddress', 'clinicPhone', 'signature'];
  const sig = req.body.signature;
  if (sig && !(typeof sig === 'string' && sig.startsWith('data:image/png;base64,') && sig.length < 300000))
    return res.status(400).json({ error: 'Signature must be a PNG image under about 200 KB.' });
  const user = await User.findByIdAndUpdate(req.uid, pick(req.body, fields), { new: true, runValidators: true });
  res.json(safe(user));
}));

// ---- prescriptions ----
const RX_FIELDS = ['patient', 'date', 'diagnosis', 'medicines', 'advice', 'followUp'];
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

app.get('/api/prescriptions', auth, handle(async (req, res) => {
  const filter = { doctor: req.uid };
  if (req.query.q) filter['patient.name'] = new RegExp(esc(String(req.query.q)), 'i');
  res.json(await Rx.find(filter).sort({ date: -1, createdAt: -1 }).limit(100));
}));

app.post('/api/prescriptions', auth, handle(async (req, res) => {
  res.status(201).json(await Rx.create({ ...pick(req.body, RX_FIELDS), doctor: req.uid }));
}));

app.get('/api/prescriptions/:id', auth, handle(async (req, res) => {
  const rx = await Rx.findOne({ _id: req.params.id, doctor: req.uid });
  rx ? res.json(rx) : res.status(404).json({ error: 'Prescription not found.' });
}));

app.put('/api/prescriptions/:id', auth, handle(async (req, res) => {
  const rx = await Rx.findOneAndUpdate({ _id: req.params.id, doctor: req.uid }, pick(req.body, RX_FIELDS),
    { new: true, runValidators: true });
  rx ? res.json(rx) : res.status(404).json({ error: 'Prescription not found.' });
}));

app.delete('/api/prescriptions/:id', auth, handle(async (req, res) => {
  const r = await Rx.deleteOne({ _id: req.params.id, doctor: req.uid });
  r.deletedCount ? res.json({ ok: true }) : res.status(404).json({ error: 'Prescription not found.' });
}));

mongoose.connect(MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`)))
  .catch((e) => { console.error('MongoDB connection failed:', e.message); process.exit(1); });
