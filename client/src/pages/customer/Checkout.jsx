
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { checkout } from '../../services/checkoutService';

export default function Checkout() {
  const { cart, loading, refreshCart } = useCart();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [giftCardCode, setGiftCardCode] = useState('');
  const [error, setError] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);

  const total = cart.reduce(
    (sum, item) => sum + Number(item.subtotal),
    0
  );

  async function handleCheckout() {
    setError('');
    setPlacingOrder(true);

    try {
      const result = await checkout(
        paymentMethod,
        paymentMethod === 'card' ? { cardNumber, expiry } : { giftCardCode }
      );

      await refreshCart();

      navigate(`/orders/${result.orderId}`, {
        state: {
          successMessage: result.message,
        },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacingOrder(false);
    }
  }

  if (loading) {
    return <div className="container mt-4">Loading your cart...</div>;
  }

  if (cart.length === 0) {
    return (
      <div className="container mt-4 text-center">
        <h3>Your cart is empty</h3>
        <p>Add some books before checking out.</p>
        <Link to="/books" className="btn btn-danger">
          Browse Books
        </Link>
      </div>
    );
  }

  return (
    <div className="container mt-4 mb-5">
      <h2>Checkout</h2>
      <p className="text-muted">Review your order before placing it.</p>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      <div className="row g-4 mt-2">
        <div className="col-lg-7">
          <div className="card p-4">
            <h5 className="mb-3">Order Items</h5>

            {cart.map((item) => (
              <div
                key={item.book_id}
                className="d-flex justify-content-between border-bottom py-3"
              >
                <div>
                  <strong>{item.title}</strong>
                  <div className="text-muted">
                    Quantity: {item.quantity}
                  </div>
                </div>

                <strong>
                  ${Number(item.subtotal).toFixed(2)}
                </strong>
              </div>
            ))}

            <div className="d-flex justify-content-between mt-3">
              <strong>Total</strong>
              <strong>${total.toFixed(2)}</strong>
            </div>

            <Link to="/cart" className="mt-3">
              Back to cart
            </Link>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card p-4">
            <h5 className="mb-3">Payment Method</h5>

            <div className="form-check mb-3">
              <input
                className="form-check-input"
                type="radio"
                id="card"
                name="paymentMethod"
                value="card"
                checked={paymentMethod === 'card'}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />

              <label className="form-check-label" htmlFor="card">
                Credit card
              </label>
            </div>

            <div className="form-check mb-4">
              <input
                className="form-check-input"
                type="radio"
                id="giftCard"
                name="paymentMethod"
                value="gift_card"
                checked={paymentMethod === 'gift_card'}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />

              <label className="form-check-label" htmlFor="giftCard">
                Gift card
              </label>
            </div>

            {paymentMethod === 'card' && (
              <div className="mb-3">
                <label className="form-label" htmlFor="cardNumber">Card number</label>
                <input
                  className="form-control mb-2"
                  id="cardNumber"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  maxLength={23}
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                />
                <label className="form-label" htmlFor="expiry">Expiry date</label>
                <input
                  className="form-control"
                  id="expiry"
                  placeholder="MM/YY"
                  autoComplete="cc-exp"
                  maxLength={5}
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                />
              </div>
            )}

            {paymentMethod === 'gift_card' && (
              <div className="mb-3">
                <label className="form-label" htmlFor="giftCardCode">Gift card code</label>
                <input
                  className="form-control"
                  id="giftCardCode"
                  placeholder="12 letters or numbers"
                  autoComplete="off"
                  maxLength={12}
                  value={giftCardCode}
                  onChange={(e) => setGiftCardCode(e.target.value)}
                />
              </div>
            )}

            <div className="alert alert-info">
              A payment is pending until the card details are validated, then it is marked paid.
              No real money is charged.
            </div>

            <button
              className="btn btn-danger w-100"
              disabled={placingOrder || loading}
              onClick={handleCheckout}
            >
              {placingOrder ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
