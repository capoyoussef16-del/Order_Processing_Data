import { useEffect, useState } from 'react';
import { getAuthors, saveAuthor, deleteAuthor } from '../../services/authorService';

const empty = { name: '' };

export default function AuthorList() {
  const [authors, setAuthors] = useState([]);
  const [form, setForm] = useState(empty);   // form.authorId exists only when editing
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    getAuthors()
      .then((items) => { setAuthors(items); setError(''); })
      .catch((err) => setError(err.message));
  }, [reload]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await saveAuthor(form);
      setForm(empty);
      setReload(reload + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (a) => {
    if (!window.confirm(`Delete "${a.name}"?`)) return;
    try {
      await deleteAuthor(a.authorId);
      setReload(reload + 1);
    } catch (err) {
      setError(err.message);   // e.g. "Author still has books"
    }
  };

  return (
    <div className="container mt-4">
      <h2>Authors</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit} className="card card-body mb-3">
        <h5>{form.authorId ? 'Edit author' : 'Add author'}</h5>
        <input className="form-control mb-2" name="name" placeholder="Name" maxLength={150}
               value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <div>
          <button className="btn btn-primary me-2" type="submit">Save</button>
          {form.authorId && (
            <button className="btn btn-secondary" type="button" onClick={() => setForm(empty)}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <table className="table table-striped">
        <thead><tr><th>Name</th><th></th></tr></thead>
        <tbody>
          {authors.map((a) => (
            <tr key={a.authorId}>
              <td>{a.name}</td>
              <td>
                <button className="btn btn-sm btn-primary me-2" onClick={() => setForm(a)}>Edit</button>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(a)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {authors.length === 0 && <p>No authors yet.</p>}
    </div>
  );
}