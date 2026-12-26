import { useEffect, useState } from 'react';
import { getOrders, receiveOrder } from '../../services/orderService';
import { Link } from 'react-router-dom';

export default function OrderList() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    getOrders()
      .then(setOrders)
      .catch((err) => setError(err.message));
  }, [reload]);

  const handleConfirm = async (o) => {
    if (!window.confirm(`Confirm receiving ${o.quantity} copies of "${o.book}"?`)) return;
    try {
      await receiveOrder(o.orderId);
      setError('');
      setReload(reload + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container mt-4">
      <h2>Publisher Orders</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <table className="table table-striped">
        <thead>
          <tr><th>#</th><th>Book</th><th>Publisher</th><th>Qty</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.orderId}>
              <td><Link to={`/admin/orders/${o.orderId}`}>{o.orderId}</Link></td><td>{o.book}</td><td>{o.publisher}</td>
              <td>{o.quantity}</td><td>{o.status}</td>
              <td>
                {o.status === 'pending' && (
                  <button className="btn btn-sm btn-primary" onClick={() => handleConfirm(o)}>
                    Confirm
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {orders.length === 0 && <p>No orders yet.</p>}
    </div>
  );
}