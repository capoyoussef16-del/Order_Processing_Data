import { Link } from 'react-router-dom';

// One book in a grid. Member 3 can reuse this in the storefront.
export default function BookCard({ book }) {
  return (
    <div className="card h-100">
      <div className="card-body">
        <h5 className="card-title">{book.title}</h5>
        <p className="card-text text-muted">{book.category}</p>
        {/* price arrives as a string, so convert before formatting */}
        <p className="fw-bold">${Number(book.price).toFixed(2)}</p>
        <span className={`md-chip ${book.stock > 0 ? 'md-chip-ok' : 'md-chip-off'}`}>
        {book.stock > 0 ? 'In stock' : 'Out of stock'}
        </span>
      </div>
      <div className="card-footer">
        <Link to={`/books/${book.bookId}`} className="btn btn-sm btn-outline-primary">Details</Link>
      </div>
    </div>
  );
}