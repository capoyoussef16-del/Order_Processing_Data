import { useEffect, useState } from 'react';
import { getPublishers, createBook, updateBook, getAuthors, getBook } from '../../services/bookService';

const empty = { isbn: '', title: '', category: '', price: '', stock: '', publisherId: '' };

export default function BookForm({ book, onSaved }) {
  const [form, setForm] = useState(
    book ? { ...book, publisherId: book.publisherId } : empty
  );
  const [publishers, setPublishers] = useState([]);
  const [error, setError] = useState('');
  const [authors, setAuthors] = useState([]);
  // null = still loading (edit mode), so we never save before knowing the current authors
  const [authorIds, setAuthorIds] = useState(book ? null : []);
  useEffect(() => {
  getPublishers().then(setPublishers).catch((err) => setError(err.message));
  getAuthors().then(setAuthors).catch((err) => setError(err.message));
  if (book) {
    getBook(book.bookId)
      .then((full) => setAuthorIds(full.authors.map((a) => a.authorId)))
      .catch((err) => setError(err.message));
  }
  }, []);

  // One handler for every input: the input's name matches the key in `form`
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const toggleAuthor = (id) => {
  const current = authorIds || [];
  setAuthorIds(current.includes(id) ? current.filter((x) => x !== id) : [...current, id]);
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();   // stops the browser reloading the page
    try {
      // inputs always give text, but the API expects real numbers
    const payload = {
      isbn: form.isbn,
      title: form.title,
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      publisherId: Number(form.publisherId),
      authorIds,
    };
    if (book) await updateBook(book.bookId, payload);
    else await createBook(payload);
      setForm(empty);
      onSaved();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card card-body mb-3">
      {error && <div className="alert alert-danger">{error}</div>}
      <input className="form-control mb-2" name="isbn" placeholder="ISBN (10 or 13 digits)"
             value={form.isbn} onChange={handleChange} required />
      <input className="form-control mb-2" name="title" placeholder="Title"
             value={form.title} onChange={handleChange} required />
      <input className="form-control mb-2" name="category" placeholder="Category"
             value={form.category} onChange={handleChange} required />
      <input className="form-control mb-2" name="price" type="number" min="0" step="0.01"
             placeholder="Price" value={form.price} onChange={handleChange} required />
      <input className="form-control mb-2" name="stock" type="number" min="0" step="1"
             placeholder="Stock" value={form.stock} onChange={handleChange} required />
      <select className="form-select mb-2" name="publisherId"
              value={form.publisherId} onChange={handleChange} required>
        <option value="">Choose publisher</option>
        {publishers.map((p) => (
          <option key={p.publisherId} value={p.publisherId}>{p.name}</option>
        ))}
      </select>
      <div className="mb-2">
  <label className="form-label">Authors</label>
  {authors.map((a) => (
    <div className="form-check" key={a.authorId}>
      <input className="form-check-input" type="checkbox" id={`author-${a.authorId}`}
             checked={(authorIds || []).includes(a.authorId)}
             onChange={() => toggleAuthor(a.authorId)} />
      <label className="form-check-label" htmlFor={`author-${a.authorId}`}>{a.name}</label>
    </div>
  ))}
</div>
      <button className="btn btn-primary" type="submit" disabled={authorIds === null}>{book ? 'Update book' : 'Save book'}</button>
    </form>
  );
}