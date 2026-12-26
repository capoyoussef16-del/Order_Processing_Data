import { API } from './api';
import { authHeaders } from './authHeaders';

// One helper for all calls: sends JSON and shows the API's own error message
async function request(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
    ...options,
  });
  if (res.status === 204) return null;   // delete succeeded, no body
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const getPublishers = async () => (await request('/publishers')).items;

export const savePublisher = (p) =>
  p.publisherId
    ? request(`/publishers/${p.publisherId}`, { method: 'PUT', body: JSON.stringify(p) })
    : request('/publishers', { method: 'POST', body: JSON.stringify(p) });

export const deletePublisher = (id) => request(`/publishers/${id}`, { method: 'DELETE' });