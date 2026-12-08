import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { API_URL } from '../config.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  if (token) {
    return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const endpoint = isRegister ? '/api/v1/auth/register' : '/api/v1/auth/login';
      const payload = isRegister
        ? { name, email, password, phone }
        : { email, password };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Authentication failed.');
      }

      if (isRegister && !data.token) {
        setMessage('Registration successful. Please log in.');
        setIsRegister(false);
        setPassword('');
        return;
      }

      const nextRole = data.customer?.role || data.role;
      login({
        customer: data.customer || null,
        token: data.token,
        role: nextRole,
      });

      navigate(nextRole === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) {
      setError(err.message || 'Unable to authenticate. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function toggleMode() {
    setIsRegister((prev) => !prev);
    setError('');
    setMessage('');
  }

  return (
    <section className="container">
      <div className="card">
        <h1>{isRegister ? 'Register Customer' : 'SwiftParcel Login'}</h1>

        {error && <div className="alert-error">{error}</div>}
        {message && <div className="alert-success">{message}</div>}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <div className="form-group">
                <label htmlFor="name">Name</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="phone">Phone</label>
                <input
                  id="phone"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Please wait...' : isRegister ? 'Register' : 'Login'}
          </button>
        </form>

        <p style={{ marginTop: '1rem', marginBottom: 0 }}>
          <button type="button" className="btn-link" onClick={toggleMode}>
            {isRegister
              ? 'Already have an account? Login'
              : 'New customer? Register here'}
          </button>
        </p>
      </div>
    </section>
  );
}

