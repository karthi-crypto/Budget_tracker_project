import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import { signup } from '../utils/api';
import { FiArrowRight } from 'react-icons/fi';
import './Login.css';

function Signup() {
  const [form, setForm] = useState({ username: '', password: '', firstName: '', lastName: '', email: '', role: 'PRIMARY_USER' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await signup(form);
      const { user, token } = res.data;
      login(user, token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Username may already exist.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="landing-logo-icon">S</div>
          <span style={{ fontWeight: 700, fontSize: '1rem' }}>SmartBudget AI</span>
        </div>
        <h1 className="auth-title">Create account</h1>
        <p className="auth-subtitle">Start managing your finances intelligently</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input className="form-input" value={form.firstName}
                onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} required disabled={loading} placeholder="Arjun" />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input className="form-input" value={form.lastName}
                onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} required disabled={loading} placeholder="Sharma" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input className="form-input" value={form.username}
              onChange={e => setForm(f => ({ ...f, username: e.target.value }))} required disabled={loading} placeholder="arjun_sharma" />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required disabled={loading} placeholder="arjun@example.com" />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required disabled={loading} placeholder="Min 6 characters" />
          </div>
          <div className="form-group">
            <label className="form-label">Account Type</label>
            <select className="form-select" value={form.role}
              onChange={e => setForm(f => ({ ...f, role: e.target.value }))} disabled={loading}>
              <option value="PRIMARY_USER">Primary User (Full Access)</option>
              <option value="FAMILY_MEMBER">Family Member</option>
              <option value="DEPENDENT_USER">Dependent User</option>
            </select>
          </div>
          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> : <>Create Account <FiArrowRight size={16} /></>}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

export default Signup;
