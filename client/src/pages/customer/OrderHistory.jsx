
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getOrders } from '../../services/customerOrderService';

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadOrders() {
      try {
        const data = await getOrders();
        setOrders(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  if (loading) {
    return (
      <div className="container mt-4">
        Loading your orders...
      </div>
    );
  }

  return (
    <div className="container mt-4 mb-5">
      <h2>My Orders</h2>
      <p className="text-muted">
        View your previous purchases and their status.
      </p>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {!error && orders.length === 0 && (
        <div className="text-center py-5">
          <h4>You haven't placed any orders yet.</h4>
          <p>Browse our books and place your first order.</p>

          <Link to="/books" className="btn btn-danger">
            Browse Books
          </Link>
        </div>
      )}

      {orders.length > 0 && (
        <div className="table-responsive mt-4">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order.order_id}>
                  <td>#{order.order_id}</td>

                  <td>
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>

                  <td>
                    ${Number(order.total_amount).toFixed(2)}
                  </td>

                  <td>
                    <span className="badge bg-secondary">
                      {order.status}
                    </span>
                  </td>

                  <td>
                    <Link
                      to={`/orders/${order.order_id}`}
                      className="btn btn-outline-danger btn-sm"
                    >
                      View Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
