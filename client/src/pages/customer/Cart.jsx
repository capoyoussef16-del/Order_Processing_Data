import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useCart } from '../../context/CartContext';

export default function Cart() {
  const { cart, loading, updateItem, removeItem } = useCart();
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const navigate = useNavigate();

  const total = cart.reduce(
    (sum, item) => sum + Number(item.subtotal),
    0
  );

  async function changeQuantity(item, quantity) {
    setError('');
    setBusyId(item.book_id);

    try {
      await updateItem(item.book_id, quantity);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemove(bookId) {
    setError('');
    setBusyId(bookId);

    try {
      await removeItem(bookId);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return <div className="container mt-4">Loading your cart...</div>;
  }

  return (
    <div className="container mt-4 mb-5">
      <h2>Shopping Cart</h2>

      {error && <div className="alert alert-danger">{error}</div>}

      {cart.length === 0 ? (
        <div className="text-center py-5">
          <h4>Your cart is empty</h4>
          <p>Find something you'll enjoy reading.</p>
          <Link to="/books" className="btn btn-danger">
            Browse Books
          </Link>
        </div>
      ) : (
        <>
          <div className="row g-4 mt-2">
            <div className="col-lg-8">
              {cart.map((item) => (
                <div
                  className="card mb-3 p-3"
                  key={item.book_id}
                >
                  <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
                    <div>
                      <h5 className="mb-1">{item.title}</h5>
                      <p className="mb-1">
                        ${Number(item.price).toFixed(2)} each
                      </p>
                      <small className="text-muted">
                        {item.stock_quantity} available
                      </small>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                      <button
                        className="btn btn-outline-secondary btn-sm"
                        disabled={
                          item.quantity <= 1 || busyId === item.book_id
                        }
                        onClick={() =>
                          changeQuantity(item, Number(item.quantity) - 1)
                        }
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        className="btn btn-outline-secondary btn-sm"
                        disabled={
                          Number(item.quantity) >= Number(item.stock_quantity) ||
                          busyId === item.book_id
                        }
                        onClick={() =>
                          changeQuantity(item, Number(item.quantity) + 1)
                        }
                      >
                        +
                      </button>
                    </div>

                    <strong>
                      ${Number(item.subtotal).toFixed(2)}
                    </strong>

                    <button
                      className="btn btn-outline-danger btn-sm"
                      disabled={busyId === item.book_id}
                      onClick={() => handleRemove(item.book_id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="col-lg-4">
              <div className="card p-4">
                <h5>Order Summary</h5>

                <div className="d-flex justify-content-between mt-3">
                  <span>Subtotal</span>
                  <strong>${total.toFixed(2)}</strong>
                </div>

                <hr />

                <div className="d-flex justify-content-between mb-3">
                  <strong>Total</strong>
                  <strong>${total.toFixed(2)}</strong>
                </div>

                <button
                    className="btn btn-danger w-100"
                    disabled={busyId !== null || loading}
                    onClick={() => navigate('/checkout')}
                >
                    Proceed to Checkout
                </button>

                <Link to="/books" className="text-center mt-3">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}