import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function AdminUsers() {
  const { authFetch, user: currentUser } = useAuth();
  const [users, setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert]   = useState(null);
  const [search, setSearch] = useState('');

  const showAlert = (type, msg) => { setAlert({ type, msg }); setTimeout(() => setAlert(null), 3500); };

  const load = useCallback(async () => {
    setLoading(true);
    const { ok, data } = await authFetch('/api/admin/users');
    if (ok) setUsers(data.data);
    setLoading(false);
  }, [authFetch]);

  useEffect(() => { load(); }, [load]);

  const toggleRole = async (u) => {
    if (u._id === currentUser._id) { showAlert('error', "You can't change your own role"); return; }
    const newRole = u.role === 'admin' ? 'user' : 'admin';
    if (!window.confirm(`Make ${u.name} ${newRole}?`)) return;
    const { ok } = await authFetch(`/api/admin/users/${u._id}`, { method:'PUT', body: JSON.stringify({ role: newRole }) });
    if (ok) { showAlert('success', 'Role updated'); load(); }
    else showAlert('error', 'Failed to update role');
  };

  const toggleActive = async (u) => {
    if (u._id === currentUser._id) { showAlert('error', "You can't deactivate yourself"); return; }
    const { ok } = await authFetch(`/api/admin/users/${u._id}`, { method:'PUT', body: JSON.stringify({ isActive: !u.isActive }) });
    if (ok) { showAlert('success', u.isActive ? 'User deactivated' : 'User activated'); load(); }
    else showAlert('error', 'Failed to update user');
  };

  const deleteUser = async (u) => {
    if (u._id === currentUser._id) { showAlert('error', "You can't delete yourself"); return; }
    if (!window.confirm(`Delete user ${u.name}? This cannot be undone.`)) return;
    await authFetch(`/api/admin/users/${u._id}`, { method:'DELETE' });
    showAlert('success', 'User deleted');
    load();
  };

  const filtered = users.filter(u =>
    !search ||
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.phone?.includes(search)
  );

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem', flexWrap:'wrap', gap:'1rem' }}>
        <div>
          <div className="section-eyebrow">Manage</div>
          <h1 style={{ fontFamily:'Barlow Condensed, sans-serif', fontSize:'2rem', fontWeight:700, textTransform:'uppercase', color:'var(--white)', margin:0 }}>
            Users <span style={{ color:'var(--smoke)', fontSize:'1.2rem' }}>({users.length})</span>
          </h1>
        </div>
      </div>

      {alert && <div className={`alert ${alert.type}`}>{alert.msg}</div>}

      <div style={{ marginBottom:'1rem' }}>
        <input className="input" style={{ maxWidth:300 }} placeholder="🔍 Search by name, email, phone..." value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      <div className="card">
        {loading ? <div className="page-loading" style={{minHeight:200}}><div className="spinner"/></div> : (
          <div style={{ overflowX:'auto' }}>
            <table className="data-table">
              <thead>
                <tr><th>Name</th><th>Contact</th><th>Auth</th><th>Role</th><th>Status</th><th>Joined</th><th>Last Login</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u._id}>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:'0.7rem' }}>
                        <div style={{ width:34, height:34, borderRadius:'50%', background: u.role==='admin'?'var(--vke-blue)':'var(--steel-light)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Barlow Condensed, sans-serif', fontWeight:700, fontSize:'0.85rem', color:'#fff', flexShrink:0 }}>
                          {u.avatar ? <img src={u.avatar} alt="" style={{width:34,height:34,borderRadius:'50%',objectFit:'cover'}}/> : u.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ color:'var(--white)', fontWeight:600, fontSize:'0.9rem' }}>{u.name}</div>
                          {u._id === currentUser._id && <div style={{ fontSize:'0.68rem', color:'var(--vke-blue)' }}>You</div>}
                        </div>
                      </div>
                    </td>
                    <td>
                      {u.email && <div style={{ fontSize:'0.82rem' }}>{u.email}</div>}
                      {u.phone && <div style={{ fontSize:'0.82rem', color:'var(--smoke)' }}>+91 {u.phone}</div>}
                    </td>
                    <td>
                      <span className={`badge ${u.googleId ? 'badge-progress' : 'badge-medium'}`}>
                        {u.googleId ? '🔵 Google' : '🔑 Password'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${u.role==='admin' ? 'badge-urgent' : 'badge-medium'}`}>{u.role}</span>
                    </td>
                    <td>
                      <span className={`badge ${u.isActive ? 'badge-converted' : 'badge-spam'}`}>
                        {u.isActive ? '✓ Active' : '✗ Inactive'}
                      </span>
                    </td>
                    <td style={{ fontSize:'0.8rem', whiteSpace:'nowrap' }}>{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                    <td style={{ fontSize:'0.8rem', whiteSpace:'nowrap' }}>{u.lastLogin ? new Date(u.lastLogin).toLocaleDateString('en-IN') : '—'}</td>
                    <td>
                      <div style={{ display:'flex', gap:'0.4rem', flexWrap:'wrap' }}>
                        <button className="btn-sm ghost" onClick={() => toggleRole(u)} title="Toggle admin role">
                          {u.role==='admin' ? '👤 Make User' : '⭐ Make Admin'}
                        </button>
                        <button className={`btn-sm ${u.isActive?'danger':'success'}`} onClick={() => toggleActive(u)}>
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button className="btn-sm danger" onClick={() => deleteUser(u)}>🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={8} style={{textAlign:'center',padding:'3rem',color:'var(--smoke)'}}>No users found</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
