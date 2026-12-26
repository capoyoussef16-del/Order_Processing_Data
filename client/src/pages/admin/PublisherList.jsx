import { useEffect, useState } from 'react';
import { getPublishers, savePublisher, deletePublisher } from '../../services/publisherService';

const empty = { name: '', email: '', phone: '', address: '' };

export default function PublisherList() {
  const [publishers, setPublishers] = useState([]);
  const [form, setForm] = useState(empty);   // form.publisherId exists only when editing
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    getPublishers()
      .then((items) => { setPublishers(items); setError(''); })
      .catch((err) => setError(err.message));
  }, [reload]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await savePublisher(form);
      setForm(empty);
      setReload(reload + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    try {
      await deletePublisher(p.publisherId);
      setReload(reload + 1);
    } catch (err) {
      setError(err.message);   // e.g. "Publisher still has books"
    }
  };

  return (
    <div className="container mt-4">
      <h2>Publishers</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit} className="card card-body mb-3">
        <h5>{form.publisherId ? 'Edit publisher' : 'Add publisher'}</h5>
        <input className="form-control mb-2" name="name" placeholder="Name" maxLength={150}
               value={form.name} onChange={handleChange} required />
        <input className="form-control mb-2" name="email" placeholder="Email"
               value={form.email || ''} onChange={handleChange} />
        <input className="form-control mb-2" name="phone" placeholder="Phone"
               value={form.phone || ''} onChange={handleChange} />
        <input className="form-control mb-2" name="address" placeholder="Address" maxLength={255}
               value={form.address || ''} onChange={handleChange} />
               
        <div>
          <button className="btn btn-primary me-2" type="submit">Save</button>
          {form.publisherId && (
            <button className="btn btn-secondary" type="button" onClick={() => setForm(empty)}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <table className="table table-striped">
        <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th></th></tr></thead>
        <tbody>
          {publishers.map((p) => (
            <tr key={p.publisherId}>
              <td>{p.name}</td><td>{p.email}</td><td>{p.phone}</td>
              <td>
                <button className="btn btn-sm btn-primary me-2" onClick={() => setForm(p)}>Edit</button>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {publishers.length === 0 && <p>No publishers yet.</p>}
    </div>
  );
}