import { useEffect, useState } from 'react';
import { getPublishers, createBook, updateBook, getAuthors, getBook } from '../../services/bookService';
import { CATEGORIES } from '../../services/categories';

const empty = { isbn: '', title: '', category: '', price: '', stock: '', threshold: '', publisherId: '', publicationYear: '' };

// Returns an error message, or '' if everything is valid. Mirrors the server's rules.
const validate = (f) => {
  const thisYear = new Date().getFullYear();
  const year = Number(f.publicationYear);
  const price = Number(f.price);
  const stock = Number(f.stock);

  if (!/^(\d{13}|\d{9}[\dX])$/.test(String(f.isbn).trim()))
    return 'ISBN must be 13 digits, or 10 characters (the last may be X)';
  if (!String(f.title).trim()) return 'Title is required';
  if (String(f.title).trim().length > 200) return 'Title can be up to 200 characters';
  if (price > 99999999.99) return 'Price is too large';
  if (stock > 1000000 || Number(f.threshold) > 1000000) return 'Stock and minimum stock can be up to 1,000,000';
  if (!Number.isInteger(year) || year < 1000 || year > thisYear)
    return `Publication year must be a whole number between 1000 and ${thisYear}`;
  if (!CATEGORIES.includes(f.category)) return 'Choose a category';
  if (f.price === '' || Number.isNaN(price) || price < 0) return 'Price must be 0 or more';
  if (f.stock === '' || !Number.isInteger(stock) || stock < 0)
    return 'Stock must be a whole number, 0 or more';
  if (f.threshold === '' || !Number.isInteger(Number(f.threshold)) || Number(f.threshold) < 0)
    return 'Minimum stock must be a whole number, 0 or more';
  if (!f.publisherId) return 'Choose a publisher';
  const threshold = Number(f.threshold);
  if (f.threshold === '' || !Number.isInteger(threshold) || threshold < 0)
  return 'Threshold must be a whole number, 0 or more';
  return '';
};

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
    setError('');         // clear the previous message

    const problem = validate(form);
    if (problem) { setError(problem); return; }
    if (!authorIds || authorIds.length === 0) { setError('Choose at least one author'); return; }

    try {
      // inputs always give text, but the API expects real numbers
      const payload = {
        isbn: String(form.isbn).trim(),
        title: form.title.trim(),
        publicationYear: Number(form.publicationYear),   // this line was missing
        category: form.category,
        price: Number(form.price),
        stock: Number(form.stock),
        threshold: Number(form.threshold),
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
    <form onSubmit={handleSubmit} noValidate className="card card-body mb-3" >
      {error && <div className="alert alert-danger">{error}</div>}
      <input className="form-control mb-2" name="isbn" placeholder="ISBN (10 or 13 digits)"
             value={form.isbn} onChange={handleChange} required />
      <input className="form-control mb-2" name="title" placeholder="Title" maxLength={200}
             value={form.title} onChange={handleChange} required />
   <input className="form-control mb-2" name="publicationYear" type="number" min="1000"
       max={new Date().getFullYear()} placeholder="Publication year"
       value={form.publicationYear} onChange={handleChange} required />
<select className="form-select mb-2" name="category"
        value={form.category} onChange={handleChange} required>
  <option value="">Choose category</option>
  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
</select>
      <input className="form-control mb-2" name="price" type="number" min="0" step="0.01"
             placeholder="Price" value={form.price} onChange={handleChange} required />
      <input className="form-control mb-2" name="stock" type="number" min="0" step="1"
             placeholder="Stock" value={form.stock} onChange={handleChange} required />
      <input className="form-control mb-2" name="threshold" type="number" min="0" step="1"
             placeholder="Minimum stock (reorder threshold)" value={form.threshold} onChange={handleChange} required />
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