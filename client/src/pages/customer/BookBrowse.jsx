import { useEffect, useState } from 'react';
import BookFilters, { noFilters } from '../../components/BookFilters';
import { getBooks } from '../../services/bookService';
import BookCard from '../../components/BookCard';

export default function BookBrowse() {
  const [books, setBooks] = useState([]);
  const [filters, setFilters] = useState(noFilters);
  const [error, setError] = useState('');

  useEffect(() => {
    getBooks(filters).then(setBooks).catch((err) => setError(err.message));
  }, [filters]);

  return (
    <div className="container mt-4">
      <h2>Books</h2>
      <BookFilters filters={filters} onChange={setFilters} />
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