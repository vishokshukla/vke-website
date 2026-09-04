import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import './Auth.css';

function PasswordStrength({ password }) {
  const checks = useMemo(() => [
    { label:'At least 8 characters',   ok: password.length >= 8 },
    { label:'Uppercase letter (A–Z)',   ok: /[A-Z]/.test(password) },
    { label:'Lowercase letter (a–z)',   ok: /[a-z]/.test(password) },
    { label:'Number (0–9)',             ok: /\d/.test(password) },
  ], [password]);
  const score = checks.filter(c=>c.ok).length;
  const strength = score<=1?{label:'Very Weak',color:'#ef4444'}:score===2?{label:'Weak',color:'#f97316'}:score===3?{label:'Fair',color:'#f59e0b'}:{label:'Good',color:'#22c55e'};
  if (!password) return null;
  return (
    <div style={{ marginTop:'0.5rem' }}>
      <div style={{ display:'flex', gap:3, marginBottom:'0.4rem' }}>
        {[1,2,3,4].map(i=><div key={i} style={{ flex:1, height:3, borderRadius:2, background:i<=score?strength.color:'rgba(255,255,255,0.1)', transition:'background 0.2s' }}/>)}
      </div>
      <span style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'0.68rem', letterSpacing:'0.1em', textTransform:'uppercase', color:strength.color }}>{strength.label}</span>
      <div style={{ marginTop:'0.3rem' }}>
        {checks.map(c=><div key={c.label} style={{ fontSize:'0.72rem', color:c.ok?'#4ade80':'rgba(143,163,187,0.7)', display:'flex', alignItems:'center', gap:'0.35rem' }}><span>{c.ok?'✓':'○'}</span>{c.label}</div>)}
      </div>
    </div>
  );
}

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [tokenValid, setTokenValid] = useState(null); // null=checking, true, false
  const [form, setForm]   = useState({ password:'', confirm:'' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [showPw, setShowPw] = useState(false);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    if (!token) { setTokenValid(false); return; }
    fetch(`/api/auth/reset-password/verify?token=${token}`)
      .then(r=>r.json())
      .then(d=>setTokenValid(d.valid))
      .catch(()=>setTokenValid(false));
  }, [token]);

  const validate = () => {
    const e = {};
    if (!form.password)          e.password = 'Password is required';
    else if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
    else if (!/[A-Z]/.test(form.password)) e.password = 'Must include an uppercase letter';
    else if (!/\d/.test(form.password))    e.password = 'Must include a number';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setStatus('loading'); setApiError('');
    try {
      const res = await fetch('/api/auth/reset-password', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ token, password: form.password }),
      });
      const data = await res.json();
      if (data.success) {
        setStatus('done');
        setTimeout(() => navigate('/login'), 3000);
      } else {
        setApiError(data.errors?.[0]?.msg || data.message || 'Reset failed');
        setStatus('idle');
      }
    } catch(err) { setApiError('Network error. Try again.'); setStatus('idle'); }
  };

  if (tokenValid === null) return <div className="page-loading"><div className="spinner"/><p>Verifying link...</p></div>;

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

        {!tokenValid ? (
          <div>
            <h2 className="auth-title" style={{color:'var(--danger)'}}>Link Expired</h2>
            <p className="auth-sub">This password reset link is invalid or has expired.</p>
            <div className="alert error" style={{ margin:'1rem 0' }}>Reset links are valid for 1 hour. Please request a new one.</div>
            <Link to="/forgot-password" className="btn-primary auth-submit" style={{display:'block',textAlign:'center',clipPath:'none',borderRadius:4}}>Request New Link →</Link>
            <p className="auth-footer" style={{marginTop:'1rem'}}><Link to="/login">← Back to Login</Link></p>
          </div>
        ) : status === 'done' ? (
          <div>
            <h2 className="auth-title">Password Reset!</h2>
            <div className="alert success" style={{ margin:'1rem 0' }}>✅ Your password has been reset successfully. Redirecting to login...</div>
            <Link to="/login" className="btn-primary auth-submit" style={{display:'block',textAlign:'center',clipPath:'none',borderRadius:4}}>Go to Login →</Link>
          </div>
        ) : (
          <>
            <h2 className="auth-title">Set New Password</h2>
            <p className="auth-sub">Choose a strong password for your account</p>
            {apiError && <div className="alert error">{apiError}</div>}
            <form onSubmit={handleSubmit} noValidate>
              <div className="form-field">
                <label>New Password <span className="req">*</span></label>
                <div style={{ position:'relative' }}>
                  <input className={`input ${errors.password?'error':''}`}
                    type={showPw?'text':'password'} placeholder="Min. 8 characters"
                    value={form.password} onChange={e=>{setForm(f=>({...f,password:e.target.value}));setErrors(er=>({...er,password:''}));}}
                    style={{ paddingRight:'2.8rem' }} />
                  <button type="button" onClick={()=>setShowPw(s=>!s)}
                    style={{ position:'absolute', right:'0.75rem', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'var(--smoke)' }}>
                    {showPw?'🙈':'👁️'}
                  </button>
                </div>
                {errors.password && <div className="input-error">{errors.password}</div>}
                <PasswordStrength password={form.password} />
              </div>
              <div className="form-field">
                <label>Confirm New Password <span className="req">*</span></label>
                <input className={`input ${errors.confirm?'error':''}`}
                  type="password" placeholder="Repeat new password"
                  value={form.confirm} onChange={e=>{setForm(f=>({...f,confirm:e.target.value}));setErrors(er=>({...er,confirm:''}));}} />
                {errors.confirm && <div className="input-error">{errors.confirm}</div>}
                {form.confirm && form.password===form.confirm && <div style={{fontSize:'0.75rem',color:'#4ade80',marginTop:'0.3rem'}}>✓ Passwords match</div>}
              </div>
              <button type="submit" className="btn-primary auth-submit" disabled={status==='loading'}>
                {status==='loading'?<><span className="spinner" style={{width:16,height:16,borderWidth:2}}/> Resetting...</>:'Reset Password →'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
