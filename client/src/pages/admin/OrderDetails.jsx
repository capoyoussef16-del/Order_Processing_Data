import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getOrders } from '../../services/orderService';

export default function OrderDetails() {
  const { id } = useParams();   // the number in the address
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getOrders()
      .then((orders) => {
        const foundOrder = orders.find(
          (order) => String(order.orderId) === String(id)
        );

        if (!foundOrder) {
          setError('Order not found.');
          return;
        }

        setOrder(foundOrder);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  const date = (d) => (d ? new Date(d).toLocaleString() : 'Not yet');

  return (
    <div className="container mt-4">
      <Link to="/admin/orders">Back to orders</Link>
      {error && <div className="alert alert-danger">{error}</div>}
      {order && (
        <div className="card card-body mt-3">
          <h2>Order #{order.orderId}</h2>
          <p>Book: {order.book}</p>
          <p>Publisher: {order.publisher}</p>
          <p>Quantity: {order.quantity}</p>
          <p>Status: {order.status}</p>
          <p>Created: {date(order.createdAt)}</p>
          <p>Received: {date(order.receivedAt)}</p>
        </div>
      )}
    </div>
  );
}