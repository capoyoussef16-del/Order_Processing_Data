import { useEffect, useState } from 'react';
import { getAdmins, addAdmin } from '../../services/adminService';
import PasswordInput from '../../components/PasswordInput';

const empty = { username: '', email: '', password: '' };

export default function AdminList() {
  const [admins, setAdmins] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    getAdmins().then(setAdmins).catch((err) => setError(err.message));
  }, [reload]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');     // an edit makes the old message out of date
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const added = await addAdmin(form);
      setSuccess(`Admin "${added.username}" added`);
      setForm(empty);
      setReload(reload + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container mt-4">
      <h2>Admins</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit} className="card card-body mb-3">
        <h5>Add admin</h5>
        <input className="form-control mb-2" name="username" placeholder="Username" autoComplete="off"
               maxLength={50} value={form.username} onChange={handleChange} required />
        <input className="form-control mb-2" name="email" type="email" placeholder="Email" autoComplete="off"
               value={form.email} onChange={handleChange} required />
        <div className="mb-2">
          <PasswordInput className="form-control" name="password" placeholder="Password (at least 8 characters)"
                         autoComplete="new-password" minLength={8} value={form.password}
                         onChange={handleChange} required />
        </div>
        <div>
          <button className="btn btn-primary" type="submit">Add</button>
        </div>
      </form>

      <table className="table table-striped">
        <thead><tr><th>Username</th><th>Email</th><th>Added</th></tr></thead>
        <tbody>
          {admins.map((a) => (
            <tr key={a.userId}>
              <td>{a.username}</td>
              <td>{a.email}</td>
              <td>{new Date(a.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
