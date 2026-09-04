import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';

const ICONS = ['👷','🔧','⚡','🦺','🏗️','👔','🛠️','🔩','🪛','🪚','📋','🚒','🔥','⚙️'];
const EMPTY = { role: '', quantity: 1, icon: '👷', order: 0 };

export default function AdminStaff() {
  const { authFetch } = useAuth();
  const [staff, setStaff]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal]   = useState(null);
  const [form, setForm]     = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert]   = useState(null);

  const showAlert = (type, msg) => { setAlert({ type, msg }); setTimeout(() => setAlert(null), 3500); };

  const load = useCallback(async () => {
    setLoading(true);
    const { ok, data } = await authFetch('/api/admin/staff');
    if (ok) setStaff(data.data);
    setLoading(false);
  }, [authFetch]);

  useEffect(() => { load(); }, [load]);

  const openAdd  = () => { setForm({ ...EMPTY, order: staff.length + 1 }); setModal('add'); };
  const openEdit = (s) => { setForm({ ...s }); setModal('edit'); };
  const closeModal = () => { setModal(null); setForm(EMPTY); };

  const save = async () => {
    if (!form.role.trim()) { showAlert('error', 'Role name is required'); return; }
    if (form.quantity < 0) { showAlert('error', 'Quantity cannot be negative'); return; }
    setSaving(true);
    const isEdit = modal === 'edit';
    const { ok } = await authFetch(
      isEdit ? `/api/admin/staff/${form._id}` : '/api/admin/staff',
      { method: isEdit ? 'PUT' : 'POST', body: JSON.stringify(form) }
    );
    if (ok) { showAlert('success', isEdit ? 'Staff entry updated' : 'Staff entry added'); closeModal(); load(); }
    else showAlert('error', 'Failed to save');
    setSaving(false);
  };

  const remove = async (id, role) => {
    if (!window.confirm(`Delete "${role}"?`)) return;
    await authFetch(`/api/admin/staff/${id}`, { method: 'DELETE' });
    showAlert('success', 'Deleted'); load();
  };

  const total = staff.reduce((s, x) => s + (x.quantity || 0), 0);

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem', flexWrap:'wrap', gap:'1rem' }}>
        <div>
          <div className="section-eyebrow">Manage</div>
          <h1 style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'2rem', fontWeight:700, textTransform:'uppercase', color:'var(--white)', margin:0 }}>
            Staff Details <span style={{ color:'var(--smoke)', fontSize:'1.2rem' }}>({total} total)</span>
          </h1>
        </div>
        <button className="btn-primary" onClick={openAdd} style={{ clipPath:'none', borderRadius:4 }}>+ Add Role</button>
      </div>

      {alert && <div className={`alert ${alert.type}`}>{alert.msg}</div>}

      <div className="alert info" style={{ marginBottom:'1.5rem' }}>
        ℹ️ Staff details appear in the <strong>Company Profile PDF</strong> and on the <strong>About</strong> page of the website.
      </div>

      {/* Summary cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))', gap:'1rem', marginBottom:'2rem' }}>
        {staff.map(s => (
          <div key={s._id} className="stat-card" style={{ cursor:'pointer' }} onClick={() => openEdit(s)}>
            <div style={{ fontSize:'1.8rem', marginBottom:'0.5rem' }}>{s.icon}</div>
            <div className="stat-card__value">{s.quantity}</div>
            <div className="stat-card__label">{s.role}</div>
          </div>
        ))}
        <div className="stat-card success">
          <div style={{ fontSize:'1.8rem', marginBottom:'0.5rem' }}>👥</div>
          <div className="stat-card__value">{total}</div>
          <div className="stat-card__label">Total Staff</div>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {loading ? <div className="page-loading" style={{minHeight:200}}><div className="spinner"/></div> : (
          <div style={{ overflowX:'auto' }}>
            <table className="data-table">
              <thead>
                <tr><th>Icon</th><th>Designation / Role</th><th>Quantity</th><th>Order</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {staff.map(s => (
                  <tr key={s._id}>
                    <td style={{ fontSize:'1.5rem', textAlign:'center' }}>{s.icon}</td>
                    <td style={{ color:'var(--white)', fontWeight:600, fontSize:'0.95rem' }}>{s.role}</td>
                    <td>
                      <span style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'1.4rem', fontWeight:800, color:'var(--vke-blue)' }}>{s.quantity}</span>
                    </td>
                    <td style={{ color:'var(--smoke)', fontSize:'0.82rem' }}>{s.order}</td>
                    <td>
                      <div style={{ display:'flex', gap:'0.5rem' }}>
                        <button className="btn-sm ghost" onClick={() => openEdit(s)}>✏️ Edit</button>
                        <button className="btn-sm danger" onClick={() => remove(s._id, s.role)}>🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {staff.length === 0 && <tr><td colSpan={5} style={{textAlign:'center',padding:'3rem',color:'var(--smoke)'}}>No staff entries yet. Add your team roles.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && closeModal()}>
          <div className="modal" style={{ maxWidth:480 }}>
            <div className="modal-header">
              <h3>{modal==='add' ? 'Add Staff Role' : 'Edit Staff Role'}</h3>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
            <div className="modal-body">
              {/* Icon picker */}
              <div className="form-field">
                <label>Icon</label>
                <div style={{ display:'flex', gap:'0.4rem', flexWrap:'wrap', marginBottom:'0.5rem' }}>
                  {ICONS.map(ic => (
                    <button key={ic} type="button" onClick={() => setForm(f=>({...f,icon:ic}))}
                      style={{ width:38, height:38, fontSize:'1.2rem', background:form.icon===ic?'rgba(41,169,225,0.2)':'rgba(255,255,255,0.05)', border:`1px solid ${form.icon===ic?'var(--vke-blue)':'rgba(255,255,255,0.1)'}`, borderRadius:6, cursor:'pointer' }}>
                      {ic}
                    </button>
                  ))}
                </div>
                <input className="input" placeholder="Or paste any emoji" value={form.icon} onChange={e=>setForm(f=>({...f,icon:e.target.value}))} style={{ maxWidth:120 }} />
              </div>
              <div className="form-field">
                <label>Designation / Role <span className="req">*</span></label>
                <input className="input" placeholder="e.g. Supervisor, Fitter, Welder" value={form.role} onChange={e=>setForm(f=>({...f,role:e.target.value}))} />
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                <div className="form-field">
                  <label>Quantity <span className="req">*</span></label>
                  <input className="input" type="number" min={0} value={form.quantity} onChange={e=>setForm(f=>({...f,quantity:parseInt(e.target.value)||0}))} />
                </div>
                <div className="form-field">
                  <label>Display Order</label>
                  <input className="input" type="number" value={form.order} onChange={e=>setForm(f=>({...f,order:parseInt(e.target.value)||0}))} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-sm ghost" onClick={closeModal}>Cancel</button>
              <button className="btn-sm primary" onClick={save} disabled={saving}>{saving?'Saving...':'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
