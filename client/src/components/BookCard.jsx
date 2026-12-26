import { Link } from 'react-router-dom';
import BookCover from './BookCover';

// The whole card is clickable: the title link is stretched over it
export default function BookCard({ book }) {
  const inStock = book.stock > 0;
  return (
    <div className="card h-100 md-card-link">
        <BookCover title={book.title} isbn={book.isbn} className="md-cover-sm" />         <div className="card-body">
        <h5 className="card-title">
          <Link to={`/books/${book.bookId}`} className="stretched-link">{book.title}</Link>
        </h5>
        <p className="card-text">{book.category}</p>
        <p className="fw-bold mb-2">${Number(book.price).toFixed(2)}</p>
        <span className={`md-chip ${!inStock ? 'md-chip-off' : book.stock <= 5 ? 'md-chip-warn' : 'md-chip-ok'}`}>
        {!inStock ? 'Out of stock' : book.stock <= 5 ? 'Low stock' : 'In stock'}
        </span>
      </div>
    </div>
  );
}