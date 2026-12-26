import { API } from './api';
import { authHeaders } from './authHeaders';
// Same helper as publisherService.js: sends JSON, shows the API's own error message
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

export const getAuthors = async () => (await request('/authors')).items;

export const saveAuthor = (a) =>
  a.authorId
    ? request(`/authors/${a.authorId}`, { method: 'PUT', body: JSON.stringify({ name: a.name }) })
    : request('/authors', { method: 'POST', body: JSON.stringify({ name: a.name }) });

export const deleteAuthor = (id) => request(`/authors/${id}`, { method: 'DELETE' });