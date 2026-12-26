import { useEffect, useState } from 'react';
import { getBooks, deleteBook } from '../../services/bookService';
import BookForm from './BookForm';

export default function BookList() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);   // bumping this re-runs the fetch
  const [editing, setEditing] = useState(null);   // null = closed, {} = adding, book = editing

  useEffect(() => {
    setLoading(true);
    getBooks(search)
      .then((items) => { setBooks(items); setError(''); })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [search, reload]);

  const handleDelete = async (book) => {
    if (!window.confirm(`Delete "${book.title}"?`)) return;
    try {
      await deleteBook(book.bookId);
      setBooks(books.filter((b) => b.bookId !== book.bookId));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container mt-4">
      <h2>Books</h2>
      <button className="btn btn-success mb-3" onClick={() => setEditing(editing ? null : {})}>
        {editing ? 'Close' : 'Add book'}
        </button>
        {editing && (
        <BookForm
            key={editing.bookId || 'new'}
            book={editing.bookId ? editing : null}
            onSaved={() => { setEditing(null); setReload(reload + 1); }}
        />
        )}
      <input className="form-control mb-3" placeholder="Search title or ISBN"
             value={search} onChange={(e) => setSearch(e.target.value)} />
      {error && <div className="alert alert-danger">{error}</div>}
      {loading && <p>Loading...</p>}
            <table className="table table-striped">
        <thead>
          <tr>
            <th>Title</th><th>ISBN</th><th>Category</th><th>Year</th><th>Price</th><th>Stock</th><th>Min</th><th></th>
          </tr>
        </thead>
        <tbody>
          {books.map((b) => (
            <tr key={b.bookId}>
              <td>{b.title}</td><td>{b.isbn}</td><td>{b.category}</td><td>{b.publicationYear}</td>
              <td>{b.price}</td><td>{b.stock}</td><td>{b.threshold}</td>
              <td>
                <button className="btn btn-sm btn-primary me-2" onClick={() => setEditing(b)}>Edit</button>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(b)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!loading && books.length === 0 && <p>No books yet.</p>}
    </div>
  );
}