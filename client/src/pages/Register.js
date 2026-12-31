import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { GOOGLE_ENABLED } from '../utils/google';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

function PasswordStrength({ password }) {
  const checks = useMemo(() => [
    { label: 'At least 8 characters',     ok: password.length >= 8 },
    { label: 'Uppercase letter (A–Z)',     ok: /[A-Z]/.test(password) },
    { label: 'Lowercase letter (a–z)',     ok: /[a-z]/.test(password) },
    { label: 'Number (0–9)',               ok: /\d/.test(password) },
    { label: 'Special character (!@#…)',   ok: /[^A-Za-z0-9]/.test(password) },
  ], [password]);

  const score = checks.filter(c => c.ok).length;
  const strength = score <= 1 ? { label:'Very Weak', color:'#ef4444' }
    : score === 2 ? { label:'Weak',    color:'#f97316' }
    : score === 3 ? { label:'Fair',    color:'#f59e0b' }
    : score === 4 ? { label:'Good',    color:'#84cc16' }
    :               { label:'Strong',  color:'#22c55e' };

  if (!password) return null;

  return (
    <div style={{ marginTop: '0.5rem' }}>
      {/* Bar */}
      <div style={{ display:'flex', gap:3, marginBottom:'0.5rem' }}>
        {[1,2,3,4,5].map(i => (
          <div key={i} style={{ flex:1, height:3, borderRadius:2, background: i<=score ? strength.color : 'rgba(255,255,255,0.1)', transition:'background 0.2s' }} />
        ))}
      </div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.4rem' }}>
        <span style={{ fontFamily:'Barlow Condensed, sans-serif', fontSize:'0.68rem', letterSpacing:'0.1em', textTransform:'uppercase', color: strength.color }}>{strength.label}</span>
      </div>
      {/* Checklist */}
      <div style={{ display:'flex', flexDirection:'column', gap:'0.2rem' }}>
        {checks.map(c => (
          <div key={c.label} style={{ display:'flex', alignItems:'center', gap:'0.4rem', fontSize:'0.75rem', color: c.ok ? '#4ade80' : 'rgba(143,163,187,0.7)' }}>
            <span style={{ fontSize:'0.7rem' }}>{c.ok ? '✓' : '○'}</span>
            {c.label}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Register() {
  const { saveAuth } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]     = useState({ name:'', email:'', phone:'', password:'', confirm:'' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading]   = useState(false);
  const [showPw, setShowPw]     = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim())  e.name = 'Name is required';
    if (!form.email.trim() && !form.phone.trim()) e.email = 'Email or mobile number is required';
    if (form.email && !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email address';
    if (form.phone && !/^[6-9]\d{9}$/.test(form.phone)) e.phone = 'Invalid Indian mobile number (10 digits)';
    if (!form.password)            e.password = 'Password is required';
    else if (form.password.length < 8)  e.password = 'Password must be at least 8 characters';
    else if (!/[A-Z]/.test(form.password)) e.password = 'Password must include at least one uppercase letter';
    else if (!/\d/.test(form.password)) e.password = 'Password must include at least one number';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true); setApiError('');
    try {
      const { confirm, ...payload } = form;
      const res = await fetch('/api/auth/register', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) { saveAuth(data.token, data.user); navigate('/portal'); }
      else {
        const msg = data.errors?.[0]?.msg || data.message || 'Registration failed';
        setApiError(msg);
      }
    } catch(err) { setApiError('Network error. Please try again.'); }
    finally { setLoading(false); }
  };

  const handleGoogle = async (credential) => {
    setLoading(true); setApiError('');
    try {
      const res = await fetch('/api/auth/google', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ credential }) });
      const data = await res.json();
      if (data.success) { saveAuth(data.token, data.user); navigate('/portal'); }
      else setApiError(data.message || 'Google sign-up failed');
    } catch(err) { setApiError('Google sign-up error'); }
    finally { setLoading(false); }
  };

  const set = (field) => (e) => {
    setForm(f => ({...f, [field]: e.target.value}));
    setErrors(er => ({...er, [field]: ''}));
  };

  // Live confirm match check
  const confirmMismatch = form.confirm && form.password !== form.confirm;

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

        <h2 className="auth-title">Create Account</h2>
        <p className="auth-sub">Register to track your fire safety enquiries in real time</p>

        {apiError && <div className="alert error">{apiError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label>Full Name <span className="req">*</span></label>
            <input className={`input ${errors.name?'error':''}`} placeholder="Your full name" value={form.name} onChange={set('name')} />
            {errors.name && <div className="input-error">{errors.name}</div>}
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label>Email Address</label>
              <input className={`input ${errors.email?'error':''}`} type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} />
              {errors.email && <div className="input-error">{errors.email}</div>}
            </div>
            <div className="form-field">
              <label>Mobile Number</label>
              <input className={`input ${errors.phone?'error':''}`} type="tel" placeholder="98XXXXXXXX" value={form.phone} onChange={set('phone')} maxLength={10} />
              {errors.phone && <div className="input-error">{errors.phone}</div>}
            </div>
          </div>
          <p style={{ fontSize:'0.76rem', color:'var(--smoke)', marginTop:'-0.7rem', marginBottom:'1rem' }}>
            Provide at least one — email or mobile number
          </p>

          <div className="form-field">
            <label>Password <span className="req">*</span></label>
            <div style={{ position:'relative' }}>
              <input className={`input ${errors.password?'error':''}`}
                type={showPw ? 'text' : 'password'}
                placeholder="Min. 8 characters"
                value={form.password}
                onChange={set('password')}
                style={{ paddingRight:'2.8rem' }} />
              <button type="button" onClick={() => setShowPw(s=>!s)}
                style={{ position:'absolute', right:'0.75rem', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'var(--smoke)', fontSize:'0.9rem' }}>
                {showPw ? '🙈' : '👁️'}
              </button>
            </div>
            {errors.password && <div className="input-error">{errors.password}</div>}
            {/* Live strength indicator */}
            <PasswordStrength password={form.password} />
          </div>

          <div className="form-field">
            <label>Confirm Password <span className="req">*</span></label>
            <div style={{ position:'relative' }}>
              <input className={`input ${errors.confirm||confirmMismatch?'error':''}`}
                type={showConfirm ? 'text' : 'password'}
                placeholder="Repeat password"
                value={form.confirm}
                onChange={set('confirm')}
                style={{ paddingRight:'2.8rem' }} />
              <button type="button" onClick={() => setShowConfirm(s=>!s)}
                style={{ position:'absolute', right:'0.75rem', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'var(--smoke)', fontSize:'0.9rem' }}>
                {showConfirm ? '🙈' : '👁️'}
              </button>
            </div>
            {(errors.confirm || confirmMismatch) && (
              <div className="input-error">{errors.confirm || '⚠️ Passwords do not match'}</div>
            )}
            {form.confirm && !confirmMismatch && form.password && (
              <div style={{ fontSize:'0.75rem', color:'#4ade80', marginTop:'0.3rem' }}>✓ Passwords match</div>
            )}
          </div>

          <button type="submit" className="btn-primary auth-submit" disabled={loading}>
            {loading ? <><span className="spinner" style={{width:16,height:16,borderWidth:2}} /> Creating Account...</> : 'Create Account →'}
          </button>
        </form>

        {GOOGLE_ENABLED && (<>
        <div className="auth-divider"><span>or continue with</span></div>
        <div className="google-btn-wrap">
          <GoogleLogin onSuccess={cr => handleGoogle(cr.credential)} onError={() => setApiError('Google sign-up failed')}
            theme="filled_black" shape="rectangular" width="100%" />
        </div>
        </>)}
        <p className="auth-footer">Already have an account? <Link to="/login">Sign in →</Link></p>
        <p className="auth-footer"><Link to="/">← Back to website</Link></p>
      </div>
    </div>
  );
}
