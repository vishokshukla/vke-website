import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { GOOGLE_ENABLED } from '../utils/google';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

export default function Login() {
  const { saveAuth } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]     = useState({ identifier: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading]   = useState(false);

  const validate = () => {
    const e = {};
    if (!form.identifier.trim()) e.identifier = 'Email or phone is required';
    if (!form.password)           e.password   = 'Password is required';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true); setApiError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        saveAuth(data.token, data.user);
        navigate(data.user.role === 'admin' ? '/admin' : '/portal');
      } else {
        setApiError(data.message || 'Login failed');
      }
    } catch(err) { setApiError('Network error. Please try again.'); }
    finally { setLoading(false); }
  };

  const handleGoogle = async (credential) => {
    setLoading(true); setApiError('');
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential }),
      });
      const data = await res.json();
      if (data.success) { saveAuth(data.token, data.user); navigate(data.user.role === 'admin' ? '/admin' : '/portal'); }
      else setApiError(data.message || 'Google login failed');
    } catch(err) { setApiError('Google login error'); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <svg width="44" height="44" viewBox="0 0 100 100" fill="none">
            <path d="M50 8 A44 44 0 1 1 49.9 8" stroke="#29A9E1" strokeWidth="9" strokeLinecap="round" fill="none" strokeDasharray="220 30"/>
            <path d="M30 14 A 26 26 0 0 1 70 14" stroke="#29A9E1" strokeWidth="9" strokeLinecap="round" fill="none"/>
            <path d="M22 28 L50 72 L78 28" stroke="#29A9E1" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          </svg>
          <div>
            <div className="auth-logo-name">V K <span>ENGINEERING</span></div>
            <div className="auth-logo-sub">Customer Portal</div>
          </div>
        </div>

        <h2 className="auth-title">Welcome Back</h2>
        <p className="auth-sub">Sign in to track your enquiries</p>

        {apiError && <div className="alert error">{apiError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label>Email or Phone <span className="req">*</span></label>
            <input className={`input ${errors.identifier ? 'error' : ''}`} type="text" placeholder="email@example.com or 98XXXXXXXX"
              value={form.identifier} onChange={e => { setForm(f=>({...f, identifier:e.target.value})); setErrors(er=>({...er,identifier:''})); }} />
            {errors.identifier && <div className="input-error">{errors.identifier}</div>}
          </div>
          <div className="form-field">
            <label>Password <span className="req">*</span></label>
            <div className="pw-wrap">
              <input className={`input ${errors.password ? 'error' : ''}`} type="password" placeholder="Your password"
                value={form.password} onChange={e => { setForm(f=>({...f,password:e.target.value})); setErrors(er=>({...er,password:''})); }} />
            </div>
            {errors.password && <div className="input-error">{errors.password}</div>}
          </div>
          <button type="submit" className="btn-primary auth-submit" disabled={loading}>
            {loading ? <><span className="spinner" style={{width:16,height:16,borderWidth:2}} /> Signing In...</> : 'Sign In →'}
          </button>
        </form>

        {GOOGLE_ENABLED && (<>
        <div className="auth-divider"><span>or continue with</span></div>

        <div className="google-btn-wrap">
          <GoogleLogin
            onSuccess={cr => handleGoogle(cr.credential)}
            onError={() => setApiError('Google login failed')}
            theme="filled_black" shape="rectangular" width="100%"
          />
        </div>

        </>)}

        <p className="auth-footer">
          Don't have an account? <Link to="/register">Create one →</Link>
        </p>
        <p className="auth-footer">
          <Link to="/">← Back to website</Link>
        </p>
      </div>
    </div>
  );
}
