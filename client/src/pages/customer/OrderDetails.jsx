
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getOrderDetails } from '../../services/customerOrderService';

export default function OrderDetails() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadOrder() {
      try {
        const data = await getOrderDetails(id);
        setOrder(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadOrder();
  }, [id]);

  if (loading) {
    return <div className="container mt-4">Loading order details...</div>;
  }

  if (error) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">{error}</div>
        <Link to="/orders" className="btn btn-outline-danger">
          Back to My Orders
        </Link>
      </div>
    );
  }

  if (!order) return null;

  return (
    <div className="container mt-4 mb-5">
      <Link to="/orders" className="text-decoration-none">
        ← Back to My Orders
      </Link>

      <div className="d-flex justify-content-between align-items-center mt-4 mb-3">
        <h2>Order #{order.order_id}</h2>
        <span className="badge bg-secondary">{order.status}</span>
      </div>

      <div className="card p-4 mb-4">
        <h5>Order Information</h5>
        <p className="mb-2">
          <strong>Date:</strong>{' '}
          {new Date(order.created_at).toLocaleString()}
        </p>
        <p className="mb-2">
          <strong>Payment Method:</strong> {order.payment_method}
        </p>
        <p className="mb-0">
          <strong>Payment Status:</strong> {order.payment_status}
        </p>
      </div>

      <div className="card p-4">
        <h5 className="mb-3">Purchased Books</h5>

        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>ISBN</th>
                <th>Book</th>
                <th>Unit Price</th>
                <th>Quantity</th>
                <th>Subtotal</th>
              </tr>
            </thead>

            <tbody>
              {order.items.map((item) => (
                <tr key={item.book_id}>
                  <td>{item.isbn}</td>
                  <td>{item.title}</td>
                  <td>${Number(item.unit_price).toFixed(2)}</td>
                  <td>{item.quantity}</td>
                  <td>${Number(item.subtotal).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="text-end mt-3">
          <h5>
            Total: ${Number(order.total_amount).toFixed(2)}
          </h5>
        </div>
      </div>
    </div>
  );
}
