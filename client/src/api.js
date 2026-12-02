const base = import.meta.env.VITE_API_URL || '/api';
export const token = {
  get: () => localStorage.getItem('rx_token'),
  set: (t) => (t ? localStorage.setItem('rx_token', t) : localStorage.removeItem('rx_token')),
};

export async function api(path, method = 'GET', body) {
  const headers = { 'Content-Type': 'application/json' };
  if (token.get()) headers.Authorization = 'Bearer ' + token.get();
  const r = await fetch(base + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status === 401) token.set(null);
    throw new Error(data.error || 'Request failed.');
  }
  return data;
}
