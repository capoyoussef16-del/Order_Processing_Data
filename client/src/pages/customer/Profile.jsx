
import { useEffect, useState } from 'react';
import PasswordInput from '../../components/PasswordInput';
import { validateDetails } from '../../utils/validateDetails';
import { getProfile, updateProfile, changePassword } from '../../services/customerService';

export default function Profile() {
  const [profile, setProfile] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    phone: '',
    address: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [pwMessage, setPwMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    getProfile()
      .then(setProfile)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function handleChange(e) {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
    setSuccess('');   // an edit makes the old result out of date
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    const problem = validateDetails({
      firstName: profile.first_name, lastName: profile.last_name,
      email: profile.email, phone: profile.phone, address: profile.address,
    });
    if (problem) { setError(problem); return; }
    setSaving(true);

    try {
      const result = await updateProfile({
        username: profile.username,
        email: profile.email,
        firstName: profile.first_name,
        lastName: profile.last_name,
        phone: profile.phone,
        address: profile.address,
      });

      setProfile(result.profile);
      setSuccess(result.message);

      // keep the saved login details in step with the new email and username
      const saved = JSON.parse(localStorage.getItem('user') || '{}');
      localStorage.setItem('user', JSON.stringify({
        ...saved,
        email: result.profile.email,
        username: result.profile.username,
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setPwMessage({ type: '', text: '' });

    if (!pw.next.trim()) {
      setPwMessage({ type: 'danger', text: 'The new password cannot be only spaces' });
      return;
    }

    if (pw.next !== pw.confirm) {
      setPwMessage({ type: 'danger', text: 'The new passwords do not match' });
      return;
    }

    try {
      const result = await changePassword(pw.current, pw.next);
      setPw({ current: '', next: '', confirm: '' });
      setPwMessage({ type: 'success', text: result.message });
    } catch (err) {
      setPwMessage({ type: 'danger', text: err.message });
    }
  }

  if (loading) {
    return <div className="container mt-4">Loading profile...</div>;
  }

  return (
    <div className="container mt-4 mb-5">
      <h2 className="mb-4">My Profile</h2>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card p-4" style={{ maxWidth: '600px' }}>
        <form onSubmit={handleSubmit} onInvalid={() => setSuccess('')}>
          <div className="mb-3">
            <label className="form-label">Username</label>
            <input
              type="text"
              name="username"
              className="form-control"
              value={profile.username || ''}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              name="email"
              className="form-control"
              value={profile.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">First Name</label>
            <input
              type="text"
              name="first_name"
              className="form-control"
              value={profile.first_name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Last Name</label>
            <input
              type="text"
              name="last_name"
              className="form-control"
              value={profile.last_name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Phone</label>
            <input
              type="tel"
              name="phone"
              className="form-control"
              value={profile.phone || ''}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Address</label>
            <textarea
              name="address"
              maxLength={255}
              className="form-control"
              rows="3"
              value={profile.address || ''}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      <div className="card p-4 mt-4" style={{ maxWidth: '600px' }}>
        <h5 className="mb-3">Change password</h5>

        {pwMessage.text && (
          <div className={`alert alert-${pwMessage.type}`}>{pwMessage.text}</div>
        )}

        <form onSubmit={handlePasswordSubmit} onInvalid={() => setPwMessage({ type: '', text: '' })}>
          <div className="mb-3">
            <label className="form-label">Current password</label>
            <PasswordInput
              className="form-control"
              value={pw.current}
              onChange={(e) => { setPw({ ...pw, current: e.target.value }); setPwMessage({ type: '', text: '' }); }}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">New password</label>
            <PasswordInput
              className="form-control"
              minLength="8"
              value={pw.next}
              onChange={(e) => { setPw({ ...pw, next: e.target.value }); setPwMessage({ type: '', text: '' }); }}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Confirm new password</label>
            <PasswordInput
              className="form-control"
              minLength="8"
              value={pw.confirm}
              onChange={(e) => { setPw({ ...pw, confirm: e.target.value }); setPwMessage({ type: '', text: '' }); }}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary">Change password</button>
        </form>
      </div>
    </div>
  );
}
