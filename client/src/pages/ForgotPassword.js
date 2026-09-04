import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './Auth.css';

export default function ForgotPassword() {
  const [identifier, setIdentifier] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | done
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) { setError('Please enter your email or phone'); return; }
    setStatus('loading'); setError('');
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ identifier }),
      });
      const data = await res.json();
      if (data.success) setStatus('done');
      else setError(data.message || 'Something went wrong');
    } catch(err) { setError('Network error. Please try again.'); }
    finally { if (status !== 'done') setStatus('idle'); }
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

        <h2 className="auth-title">Forgot Password</h2>
        <p className="auth-sub">Enter your email or phone and we'll send a reset link</p>

        {status === 'done' ? (
          <div>
            <div className="alert success" style={{ flexDirection:'column', alignItems:'flex-start', gap:'0.5rem' }}>
              <strong>✅ Reset link sent!</strong>
              <span>If an account exists with that email, a password reset link has been sent. Check your inbox (and spam folder).</span>
            </div>
            <p className="auth-footer" style={{ marginTop:'1.5rem' }}>
              <Link to="/login">← Back to Login</Link>
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            {error && <div className="alert error" style={{ marginBottom:'1rem' }}>{error}</div>}
            <div className="form-field">
              <label>Email or Phone Number <span className="req">*</span></label>
              <input className="input" type="text" placeholder="you@example.com or 98XXXXXXXX"
                value={identifier} onChange={e => { setIdentifier(e.target.value); setError(''); }} />
            </div>
            <button type="submit" className="btn-primary auth-submit" disabled={status === 'loading'}>
              {status === 'loading' ? <><span className="spinner" style={{width:16,height:16,borderWidth:2}} /> Sending...</> : 'Send Reset Link →'}
            </button>
            <p className="auth-footer" style={{ marginTop:'1.5rem' }}>
              Remembered it? <Link to="/login">Sign in →</Link>
            </p>
            <p className="auth-footer"><Link to="/">← Back to website</Link></p>
          </form>
        )}
      </div>
    </div>
  );
}
