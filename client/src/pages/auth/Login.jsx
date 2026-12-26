import { useState } from 'react';
import PasswordInput from '../../components/PasswordInput';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../../services/authService';
import './Auth.css';

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      navigate(user.role === 'admin' ? '/admin/books' : '/books');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-overlay"></div>

      <section className="auth-card">
        <Link to="/books" className="auth-brand">
          <span className="brand-symbol">B.</span>
          BOOKSTORE
        </Link>

        <div className="auth-heading">
          <p className="auth-eyebrow">WELCOME BACK</p>
          <h1>Good to see you<span>.</span></h1>
          <p>Sign in to continue your reading journey.</p>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="email">Email or username</label>
            <input
              id="email"
              type="text"
              placeholder="you@example.com or username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <PasswordInput
              id="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
            {!loading && <span> →</span>}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account?
          <Link to="/register"> Create one</Link>
        </p>

        <Link to="/books" className="auth-back">
          ← Explore the bookstore
        </Link>
      </section>
    </main>
  );
}