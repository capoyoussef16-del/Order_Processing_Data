import { useState } from 'react';

const API = `${(import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/(api\/?)?$/, '')}/api`;

const REPORTS = {
  sales: { label: 'Total sales', fields: ['from', 'to'] },
  'top-customers': { label: 'Top 5 customers (last 3 months)', fields: [] },
  'top-books': { label: 'Top 3 books in a category', fields: ['category', 'from', 'to'] },
  replenishments: { label: 'Times a book was reordered', fields: ['isbn'] },
  'pending-publisher-orders': { label: 'Pending publisher orders', fields: [] },
};

const LABELS = {
  from: 'From', to: 'To', category: 'Category', isbn: 'ISBN', title: 'Title',
  orderCount: 'Orders', totalSales: 'Total sales', booksSold: 'Books sold',
  customerId: 'Customer ID', firstName: 'First name', lastName: 'Last name',
  totalPurchases: 'Total purchases', bookId: 'Book ID', totalSold: 'Copies sold',
  timesOrdered: 'Times ordered', orderId: 'Order ID', publisher: 'Publisher',
  quantity: 'Quantity', createdAt: 'Created',
};

export default function Reports() {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [name, setName] = useState('sales');
  const [filters, setFilters] = useState({});
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setRows(null);
  };

  async function login(e) {
    e.preventDefault();
    setError('');
    const body = Object.fromEntries(new FormData(e.target));
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      const found = data.user?.token;
      if (!res.ok || !found) return setError(data.error || data.message || 'Login failed');
      localStorage.setItem('token', found);
      setToken(found);
    } catch {
      setError('Cannot reach the server');
    }
  }

  async function run(e) {
    e.preventDefault();
    setError('');
    setRows(null);
    setLoading(true);
    const query = new URLSearchParams();
    REPORTS[name].fields.forEach((f) => filters[f] && query.set(f, filters[f].trim()));
    try {
      const res = await fetch(`${API}/reports/${name}?${query}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.status === 401) logout();
      if (!res.ok) return setError(data.error || 'Could not load report');
      const list = data.items ?? [data];
      setRows(name === 'sales' && data.orderCount === 0 ? [] : list);
    } catch {
      setError('Cannot reach the server');
    } finally {
      setLoading(false);
    }
  }

  const alert = error && <div className="alert alert-danger">{error}</div>;

  if (!token) {
    return (
      <form onSubmit={login} style={{ maxWidth: 320 }}>
        <h2>Admin login</h2>
        {alert}
        <input className="form-control mb-2" name="email" type="email" placeholder="Email" required />
        <input className="form-control mb-2" name="password" type="password" placeholder="Password" required />
        <button className="btn btn-primary">Log in</button>
      </form>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between mb-3">
        <h2>Reports</h2>
        <button className="btn btn-outline-secondary btn-sm" onClick={logout}>Log out</button>
      </div>
      <form onSubmit={run} className="row g-2 align-items-end mb-3">
        <label className="col-md-4">
          Report
          <select className="form-select" value={name} disabled={loading}
            onChange={(e) => { setName(e.target.value); setRows(null); setError(''); }}>
            {Object.entries(REPORTS).map(([key, r]) => <option key={key} value={key}>{r.label}</option>)}
          </select>
        </label>
        {REPORTS[name].fields.map((f) => {
          const isDate = f === 'from' || f === 'to';
          return (
            <label className="col-md-2" key={f}>
              {LABELS[f]}
              <input className="form-control" type={isDate ? 'date' : 'text'} value={filters[f] || ''}
                required={name !== 'top-books' || !isDate}
                onChange={(e) => setFilters({ ...filters, [f]: e.target.value })} />
            </label>
          );
        })}
        <div className="col-auto">
          <button className="btn btn-primary" disabled={loading}>{loading ? 'Loading…' : 'Run'}</button>
        </div>
      </form>
      {alert}
      {rows?.length === 0 && <p className="text-muted">No data for this report.</p>}
      {rows?.length > 0 && (
        <div className="table-responsive">
          <table className="table table-striped">
            <thead>
              <tr>{Object.keys(rows[0]).map((k) => <th key={k}>{LABELS[k] || k}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i}>
                  {Object.entries(row).map(([k, v]) => (
                    <td key={k}>{k === 'createdAt' ? new Date(v).toLocaleString() : v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}