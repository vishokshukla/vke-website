import React, { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import LazyImage from '../../components/LazyImage';

// Inline avatar fetcher for Image collection avatars
function LazyImageInline({ imageId, initials }) {
  const [src, setSrc] = React.useState(null);
  React.useEffect(() => {
    if (!imageId) return;
    fetch('/api/images/' + imageId + '/data')
      .then(r => r.json())
      .then(d => { if (d.success) setSrc(d.data.data); })
      .catch(() => {});
  }, [imageId]);
  if (!src) return <span style={{ fontFamily:'Barlow Condensed,sans-serif', fontWeight:800, fontSize:'2rem', color:'var(--white)' }}>{initials}</span>;
  return <img src={src} alt="avatar" style={{ width:'100%', height:'100%', objectFit:'cover' }} />;
}

export default function PortalProfile() {
  const { user, authFetch, saveAuth, token } = useAuth();
  const [tab, setTab]       = useState('profile');
  const [form, setForm]     = useState({ name: user?.name||'', phone: user?.phone||'' });
  const [pwForm, setPwForm] = useState({ currentPassword:'', newPassword:'', confirm:'' });
  const [saving, setSaving] = useState(false);
  const [alert, setAlert]   = useState(null);
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const [previewSrc, setPreviewSrc] = useState(user?.avatar || null);
  const fileRef = useRef();

  const showAlert = (type, msg) => { setAlert({type,msg}); setTimeout(()=>setAlert(null),4000); };

  // ── Photo upload ───────────────────────────────────────
  const handlePhotoSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { showAlert('error','Please select an image file'); return; }
    if (file.size > 2*1024*1024) { showAlert('error','Image must be under 2MB'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => setPreviewSrc(ev.target.result);
    reader.readAsDataURL(file);
  };

  const uploadPhoto = async () => {
    if (!previewSrc || previewSrc === user?.avatar) { showAlert('error','Please select a new photo first'); return; }
    setUploading(true);
    // Upload to dedicated Image collection
    const { ok, data } = await authFetch('/api/images/avatar', {
      method: 'POST',
      body: JSON.stringify({ data: previewSrc, mimeType: 'image/jpeg' }),
    });
    if (ok) {
      // Refresh user profile so avatarImageId is updated
      const meRes = await authFetch('/api/auth/me');
      if (meRes.ok) saveAuth(token, meRes.data.user);
      showAlert('success', 'Profile photo updated!');
    } else {
      showAlert('error', data.message || 'Failed to upload photo');
      setPreviewSrc(user?.avatar || null);
    }
    setUploading(false);
  };

  // ── Profile save ────────────────────────────────────────
  const saveProfile = async () => {
    if (!form.name.trim()) { setErrors({name:'Name is required'}); return; }
    setSaving(true);
    const { ok, data } = await authFetch('/api/auth/me', { method:'PUT', body: JSON.stringify(form) });
    if (ok) { saveAuth(token, data.user); showAlert('success','Profile updated'); }
    else showAlert('error', data.message||'Failed to update profile');
    setSaving(false);
  };

  // ── Password save ───────────────────────────────────────
  const savePassword = async () => {
    const e = {};
    if (!pwForm.newPassword)             e.newPassword = 'New password is required';
    else if (pwForm.newPassword.length < 8) e.newPassword = 'Password must be at least 8 characters';
    else if (!/[A-Z]/.test(pwForm.newPassword)) e.newPassword = 'Must include an uppercase letter';
    else if (!/\d/.test(pwForm.newPassword))    e.newPassword = 'Must include a number';
    if (pwForm.newPassword !== pwForm.confirm) e.confirm = 'Passwords do not match';
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    const { ok, data } = await authFetch('/api/auth/change-password', { method:'PUT', body: JSON.stringify(pwForm) });
    if (ok) { showAlert('success','Password changed successfully'); setPwForm({ currentPassword:'', newPassword:'', confirm:'' }); }
    else showAlert('error', data.message||'Failed to change password');
    setSaving(false);
  };

  // avatarImageId = uploaded photo stored in Image collection
  // avatar = Google OAuth photo URL (external URL)
  const avatarSrc = previewSrc || user?.avatar || null;
  const avatarImageId = !previewSrc && !user?.avatar && user?.avatarImageId ? user.avatarImageId : null;
  const initials  = user?.name?.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);

  return (
    <div>
      <div style={{ marginBottom:'1.5rem' }}>
        <div className="section-eyebrow">My Account</div>
        <h1 style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'2rem', fontWeight:700, textTransform:'uppercase', color:'var(--white)', margin:0 }}>Profile</h1>
      </div>

      {alert && <div className={`alert ${alert.type}`}>{alert.msg}</div>}

      {/* Avatar card */}
      <div className="card" style={{ marginBottom:'1.5rem' }}>
        <div className="card-body" style={{ display:'flex', alignItems:'center', gap:'2rem', flexWrap:'wrap' }}>
          {/* Avatar preview */}
          <div style={{ position:'relative', flexShrink:0 }}>
            <div style={{ width:90, height:90, borderRadius:'50%', overflow:'hidden', border:'3px solid var(--vke-blue)', background:'var(--steel-light)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              {avatarSrc
                ? <img src={avatarSrc} alt="avatar" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                : avatarImageId
                  ? <LazyImageInline imageId={avatarImageId} initials={initials} />
                  : <span style={{ fontFamily:'Barlow Condensed,sans-serif', fontWeight:800, fontSize:'2rem', color:'var(--white)' }}>{initials}</span>
              }
            </div>
            {user?.googleId && (
              <div style={{ position:'absolute', bottom:0, right:0, width:22, height:22, background:'#4285f4', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.7rem', border:'2px solid var(--steel-mid)' }}>G</div>
            )}
          </div>

          <div style={{ flex:1 }}>
            <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'1.4rem', fontWeight:700, color:'var(--white)', textTransform:'uppercase' }}>{user?.name}</div>
            <div style={{ color:'var(--smoke)', fontSize:'0.88rem', marginTop:2 }}>{user?.email}</div>
            {user?.phone && <div style={{ color:'var(--smoke)', fontSize:'0.88rem' }}>+91 {user?.phone}</div>}
            <div style={{ display:'flex', gap:'0.5rem', marginTop:'0.5rem', flexWrap:'wrap' }}>
              <span className={`badge ${user?.role==='admin'?'badge-urgent':'badge-medium'}`}>{user?.role}</span>
              {user?.googleId && <span className="badge badge-progress">🔵 Google</span>}
              <span className={`badge ${user?.isVerified?'badge-converted':'badge-spam'}`}>{user?.isVerified?'✓ Verified':'Unverified'}</span>
            </div>
          </div>

          {/* Photo upload controls */}
          <div style={{ display:'flex', flexDirection:'column', gap:'0.6rem', alignItems:'flex-start' }}>
            <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }} onChange={handlePhotoSelect} />
            <button className="btn-sm ghost" onClick={() => fileRef.current.click()}>
              📷 Choose Photo
            </button>
            {previewSrc && previewSrc !== user?.avatar && (
              <button className="btn-sm primary" onClick={uploadPhoto} disabled={uploading}>
                {uploading ? '⏳ Uploading...' : '💾 Save Photo'}
              </button>
            )}
            {previewSrc && previewSrc !== user?.avatar && (
              <button className="btn-sm danger" onClick={() => setPreviewSrc(user?.avatar||null)}>
                ✕ Cancel
              </button>
            )}
            <div style={{ fontSize:'0.72rem', color:'var(--smoke)' }}>JPG, PNG, WEBP · Max 2MB</div>
            {user?.googleId && !previewSrc && (
              <div style={{ fontSize:'0.72rem', color:'var(--vke-blue)', fontStyle:'italic' }}>Using Google profile photo</div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1.5rem' }}>
        {[['profile','👤 Edit Profile'],['password','🔑 Change Password']].map(([t,l]) => (
          <button key={t} onClick={() => { setTab(t); setErrors({}); }}
            className="btn-sm"
            style={{ background:tab===t?'var(--vke-blue)':'transparent', borderColor:tab===t?'var(--vke-blue)':'rgba(255,255,255,0.2)', color:'var(--white)' }}>
            {l}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="card">
          <div className="card-header"><span className="card-title">Edit Profile</span></div>
          <div className="card-body">
            <div style={{ maxWidth:480, display:'flex', flexDirection:'column', gap:0 }}>
              <div className="form-field">
                <label>Full Name <span className="req">*</span></label>
                <input className={`input ${errors.name?'error':''}`} value={form.name}
                  onChange={e=>{ setForm(f=>({...f,name:e.target.value})); setErrors(er=>({...er,name:''})); }} />
                {errors.name && <div className="input-error">{errors.name}</div>}
              </div>
              <div className="form-field">
                <label>Email</label>
                <input className="input" value={user?.email||''} disabled style={{ opacity:0.5, cursor:'not-allowed' }} />
                <div style={{ fontSize:'0.72rem', color:'var(--smoke)', marginTop:'0.3rem' }}>Email cannot be changed</div>
              </div>
              <div className="form-field">
                <label>Mobile Number</label>
                <input className={`input ${errors.phone?'error':''}`} type="tel" placeholder="98XXXXXXXX" value={form.phone}
                  onChange={e=>{ setForm(f=>({...f,phone:e.target.value})); setErrors(er=>({...er,phone:''})); }} maxLength={10} />
                {errors.phone && <div className="input-error">{errors.phone}</div>}
              </div>
              <button className="btn-primary" onClick={saveProfile} disabled={saving}
                style={{ clipPath:'none', borderRadius:4, marginTop:'0.5rem' }}>
                {saving ? 'Saving...' : '💾 Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'password' && (
        <div className="card">
          <div className="card-header"><span className="card-title">Change Password</span></div>
          <div className="card-body">
            {user?.googleId && (
              <div className="alert info" style={{ marginBottom:'1rem' }}>
                You signed in with Google. You can set a password to also enable email/phone login.
              </div>
            )}
            <div style={{ maxWidth:480 }}>
              {!user?.googleId && (
                <div className="form-field">
                  <label>Current Password</label>
                  <input className="input" type="password" value={pwForm.currentPassword}
                    onChange={e=>setPwForm(f=>({...f,currentPassword:e.target.value}))} />
                </div>
              )}
              <div className="form-field">
                <label>New Password <span className="req">*</span></label>
                <input className={`input ${errors.newPassword?'error':''}`} type="password" placeholder="Min. 8 chars, 1 uppercase, 1 number"
                  value={pwForm.newPassword} onChange={e=>{ setPwForm(f=>({...f,newPassword:e.target.value})); setErrors(er=>({...er,newPassword:''})); }} />
                {errors.newPassword && <div className="input-error">{errors.newPassword}</div>}
              </div>
              <div className="form-field">
                <label>Confirm New Password <span className="req">*</span></label>
                <input className={`input ${errors.confirm?'error':''}`} type="password" placeholder="Repeat new password"
                  value={pwForm.confirm} onChange={e=>{ setPwForm(f=>({...f,confirm:e.target.value})); setErrors(er=>({...er,confirm:''})); }} />
                {errors.confirm && <div className="input-error">{errors.confirm}</div>}
                {pwForm.confirm && pwForm.newPassword===pwForm.confirm && (
                  <div style={{ fontSize:'0.75rem', color:'#4ade80', marginTop:'0.3rem' }}>✓ Passwords match</div>
                )}
              </div>
              <button className="btn-primary" onClick={savePassword} disabled={saving}
                style={{ clipPath:'none', borderRadius:4 }}>
                {saving ? 'Changing...' : '🔑 Change Password'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
