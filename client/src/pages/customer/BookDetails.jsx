import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getBook } from '../../services/bookService';

export default function BookDetails() {
  const { id } = useParams();   // the :id from the URL
  const [book, setBook] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getBook(id).then(setBook).catch((err) => setError(err.message));
  }, [id]);

  if (error) return <div className="container mt-4 alert alert-danger">{error}</div>;
  if (!book) return <p className="container mt-4">Loading...</p>;

  return (
    <div className="container mt-4">
      <Link to="/books">&larr; Back to books</Link>
      <h2 className="mt-2">{book.title}</h2>
      <p>By {book.authors.length ? book.authors.map((a) => a.name).join(', ') : 'Unknown'}</p>
      <p>ISBN: {book.isbn} | Category: {book.category}</p>
      <p className="fw-bold">${Number(book.price).toFixed(2)}</p>
      <p>{book.stock > 0 ? `${book.stock} in stock` : 'Out of stock'}</p>
    </div>
  );
}