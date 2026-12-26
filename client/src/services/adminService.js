import { API } from './api';
import { authHeaders } from './authHeaders';

async function request(options = {}) {
  const res = await fetch(`${API}/admins`, {
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const getAdmins = async () => (await request()).items;

export const addAdmin = (admin) => request({ method: 'POST', body: JSON.stringify(admin) });
