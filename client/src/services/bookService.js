const API = 'http://localhost:5000/api';

export async function getBooks(search = '') {
  const res = await fetch(`${API}/books?search=${encodeURIComponent(search)}`);
  if (!res.ok) throw new Error('Could not load books');   // fetch doesn't throw on 404/500 by itself
  const data = await res.json();
  return data.items;
}

export async function deleteBook(id) {
  const res = await fetch(`${API}/books/${id}`, { method: 'DELETE' });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));   // 409/404 send JSON errors
    throw new Error(data.error || 'Could not delete book');
  }
}

export async function getPublishers() {
  const res = await fetch(`${API}/publishers`);
  if (!res.ok) throw new Error('Could not load publishers');
  return (await res.json()).items;
}

export async function createBook(book) {
  const res = await fetch(`${API}/books`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },   // without this, Express can't read the body
    body: JSON.stringify(book),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Could not add book');   // shows the API's own message
  return data;
}

export async function updateBook(id, book) {
  const res = await fetch(`${API}/books/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(book),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Could not update book');
  return data;
}

export async function getAuthors() {
  const res = await fetch(`${API}/authors`);
  if (!res.ok) throw new Error('Could not load authors');
  return (await res.json()).items;
}

// One book with its authors (the list doesn't include them)
export async function getBook(id) {
  const res = await fetch(`${API}/books/${id}`);
  if (!res.ok) throw new Error('Could not load book');
  return res.json();
}