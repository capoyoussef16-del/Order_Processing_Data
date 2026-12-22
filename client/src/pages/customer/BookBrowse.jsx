import { useEffect, useState } from 'react';
import { getBooks } from '../../services/bookService';
import BookCard from '../../components/BookCard';

export default function BookBrowse() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    getBooks(search).then(setBooks).catch((err) => setError(err.message));
  }, [search]);

  return (
    <div className="container mt-4">
      <h2>Books</h2>
      <input className="form-control mb-3" placeholder="Search title or ISBN"
             value={search} onChange={(e) => setSearch(e.target.value)} />
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="row g-3">
        {books.map((b) => (
          <div className="col-6 col-md-4 col-lg-3" key={b.bookId}>
            <BookCard book={b} />
          </div>
        ))}
      </div>
      {books.length === 0 && !error && <p>No books found.</p>}
    </div>
  );
}