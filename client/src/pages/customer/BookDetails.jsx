import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getBook, getBooks } from '../../services/bookService';
import BookCover from '../../components/BookCover';
import BookCard from '../../components/BookCard';
import { useCart } from '../../context/CartContext';

export default function BookDetails() {
  const { id } = useParams();
  const { addItem } = useCart();

  const [book, setBook] = useState(null);
  const [related, setRelated] = useState([]);
  const [error, setError] = useState('');
  const [cartMessage, setCartMessage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setBook(null);
    setError('');
    setCartMessage('');
    setQuantity(1);

    getBook(id)
      .then((b) => {
        setBook(b);

        getBooks('', b.category)
          .then((items) =>
            setRelated(
              items.filter((x) => String(x.bookId) !== String(id)).slice(0, 4)
            )
          )
          .catch(() => setRelated([]));
      })
      .catch((err) => setError(err.message));
  }, [id]);

  async function handleAddToCart() {
    setAdding(true);
    setCartMessage('');

    try {
      const result = await addItem(book.bookId, quantity);
      setCartMessage(result.message || 'Added to cart successfully!');
    } catch (err) {
      setCartMessage(err.message);
    } finally {
      setAdding(false);
    }
  }

  if (error) {
    return <div className="container mt-4 alert alert-danger">{error}</div>;
  }

  if (!book) {
    return <p className="container mt-4">Loading...</p>;
  }

  const inStock = book.stock > 0;

  return (
    <div className="container mt-4 mb-5">
      <Link to="/books" className="md-back">
        &larr; Back to books
      </Link>

      <div className="row g-4 mt-1">
        <div className="col-md-4 col-lg-3"><BookCover title={book.title} isbn={book.isbn}  /></div>
        <div className="col-md-8 col-lg-9">
          <span className="md-chip md-chip-off me-2">
            {book.category}
          </span>

          <span className={`md-chip ${inStock ? 'md-chip-ok' : 'md-chip-off'}`}>
            {inStock ? `${book.stock} in stock` : 'Out of stock'}
          </span>

          <h1 className="md-title mt-3">{book.title}</h1>

          <p className="md-subtitle">
            by {book.authors.length
              ? book.authors.map((a) => a.name).join(', ')
              : 'Unknown author'}
          </p>

          <p className="md-price">
            ${Number(book.price).toFixed(2)}
          </p>
          
          
          
        
          <div className="card md-facts-card">
            <dl className="md-facts">
              <div>
                <dt>ISBN</dt>
                <dd>{book.isbn}</dd>
              </div>

              <div>
                <dt>Publisher</dt>
                <dd>{book.publisherName}</dd>
              </div>

              <div>
                <dt>Published</dt>
                <dd>{book.publicationYear}</dd>
              </div>
            </dl>
          </div>










            <dl className="md-facts">
              <div>
                <dt>ISBN</dt>
                <dd>{book.isbn}</dd>
              </div>

              <div>
                <dt>Publisher</dt>
                <dd>{book.publisherName}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-4" style={{ maxWidth: '350px' }}>
            <label className="form-label">Quantity</label>

            <input
              type="number"
              className="form-control mb-3"
              min="1"
              max={book.stock}
              value={quantity}
              disabled={!inStock}
              onChange={(e) => {
                const value = Number(e.target.value);
                setQuantity(
                  Math.min(book.stock, Math.max(1, value || 1))
                );
              }}
            />

            <button
              className="btn btn-danger w-100"
              onClick={handleAddToCart}
              disabled={!inStock || adding}
            >
              {adding ? 'Adding...' : 'Add to Cart'}
            </button>

            {cartMessage && (
              <div className="alert alert-info mt-3 mb-0">
                {cartMessage}
              </div>
            )}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <>
          <h5 className="mt-5 mb-3">More in {book.category}</h5>

          <div className="row g-3">
            {related.map((b) => (
              <div className="col-6 col-md-3" key={b.bookId}>
                <BookCard book={b} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}