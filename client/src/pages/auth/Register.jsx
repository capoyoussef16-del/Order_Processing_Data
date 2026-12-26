import { useState } from 'react';
import PasswordInput from '../../components/PasswordInput';
import { validateDetails } from '../../utils/validateDetails';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../../services/authService';
import './Auth.css';

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: '',
    address: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const problem = validateDetails(form)
      || (form.password.trim() ? '' : 'Password cannot be only spaces');
    if (problem) { setError(problem); return; }
    setLoading(true);

    try {
      await register(form);
      navigate('/login', {
        state: { message: 'Account created successfully! Please sign in.' },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-overlay"></div>

      <section className="auth-card auth-register">
        <Link to="/books" className="auth-brand">
          <span className="brand-symbol">B.</span>
          BOOKSTORE
        </Link>

        <div className="auth-heading">
          <p className="auth-eyebrow">JOIN OUR COMMUNITY</p>
          <h1>Create an account<span>.</span></h1>
          <p>Your next favorite book is waiting for you.</p>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="auth-form-row">
            <div className="auth-field">
              <label htmlFor="firstName">First name</label>
              <input
                id="firstName"
                name="firstName"
                placeholder="John"
                value={form.firstName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="lastName">Last name</label>
              <input
                id="lastName"
                name="lastName"
                placeholder="Doe"
                value={form.lastName}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              placeholder="Choose a username"
              pattern="[A-Za-z0-9_.\-]{3,50}"
              title="3-50 characters: letters, numbers, dot, dash or underscore"
              value={form.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <PasswordInput
              id="password"
              name="password"
              placeholder="At least 8 characters"
              minLength="8"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="phone">Phone number</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              placeholder="Your phone number"
              value={form.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="address">Shipping address</label>
            <input
              id="address"
              name="address"
              maxLength={255}
              placeholder="Your shipping address"
              value={form.address}
              onChange={handleChange}
              required
            />
          </div>

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
            {!loading && <span> →</span>}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?
          <Link to="/login"> Sign in</Link>
        </p>

        <Link to="/books" className="auth-back">
          ← Explore the bookstore
        </Link>
      </section>
    </main>
  );
}