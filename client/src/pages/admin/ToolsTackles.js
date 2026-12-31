import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';

const ICONS = ['🔧', '🔨', '🪛', '🔩', '⚙️', '🪚', '🧯', '🚒', '🔥', '🪜', '⛑️', '🦺', '💡', '🧰', '🔌', '📏'];
const CATEGORIES = ['Hand Tools', 'Power Tools', 'Welding & Fabrication', 'Testing Equipment', 'Safety (PPE)', 'Lifting & Access', 'Vehicles', 'General'];
const EMPTY = { name: '', category: 'Hand Tools', quantity: 1, icon: '🔧', note: '', isActive: true };

export default function ToolsTackles() {
  const { authFetch } = useAuth();
  const [tools, setTools]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal]   = useState(null);
  const [form, setForm]     = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert]   = useState(null);
  const [filter, setFilter] = useState('');

  const showAlert = (type, msg) => { setAlert({ type, msg }); setTimeout(() => setAlert(null), 4000); };

  const load = useCallback(async () => {
    setLoading(true);
    const { ok, data } = await authFetch('/api/company/tools');
    if (ok) setTools(data.data); else showAlert('error', data.message || 'Could not load tools');
    setLoading(false);
  }, [authFetch]);
  useEffect(() => { load(); }, [load]);

  const closeModal = () => { setModal(null); setForm(EMPTY); };
  const openAdd  = () => { setForm(EMPTY); setModal('add'); };
  const openEdit = (t) => { setForm({ ...t }); setModal('edit'); };

  const save = async () => {
    if (!form.name.trim()) return showAlert('error', 'Tool name is required');
    const qty = parseInt(form.quantity, 10);
    if (!Number.isInteger(qty) || qty < 0) return showAlert('error', 'Quantity must be 0 or more');
    setSaving(true);
    const edit = modal === 'edit';
    const { ok, data } = await authFetch(edit ? `/api/company/tools/${form._id}` : '/api/company/tools',
      { method: edit ? 'PUT' : 'POST', body: JSON.stringify({ ...form, quantity: qty }) });
    if (ok) { showAlert('success', edit ? 'Tool updated' : 'Tool added'); closeModal(); load(); }
    else showAlert('error', data.message || 'Failed to save');
    setSaving(false);
  };

  const remove = async (t) => {
    if (!window.confirm(`Delete "${t.name}"?`)) return;
    const { ok } = await authFetch(`/api/company/tools/${t._id}`, { method: 'DELETE' });
    if (ok) { showAlert('success', 'Deleted'); load(); } else showAlert('error', 'Failed to delete');
  };

  const toggleActive = async (t) => {
    const { ok } = await authFetch(`/api/company/tools/${t._id}`, { method: 'PUT', body: JSON.stringify({ ...t, isActive: !t.isActive }) });
    if (ok) load();
  };

  const shown = tools.filter(t => !filter || `${t.name} ${t.category}`.toLowerCase().includes(filter.toLowerCase()));
  const totalQty = tools.filter(t => t.isActive).reduce((s, t) => s + (t.quantity || 0), 0);
  const cats = [...new Set([...CATEGORIES, ...tools.map(t => t.category)])];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div className="section-eyebrow">Manage</div>
          <h1 style={{ fontFamily: 'Barlow Condensed,sans-serif', fontSize: '2rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--white)', margin: 0 }}>
            Tools & Tackles <span style={{ color: 'var(--smoke)', fontSize: '1.2rem' }}>({totalQty} pcs)</span>
          </h1>
        </div>
        <button className="btn-primary" onClick={openAdd} style={{ clipPath: 'none', borderRadius: 4 }}>+ Add Tool</button>
      </div>

      {alert && <div className={`alert ${alert.type}`}>{alert.msg}</div>}
      <div className="alert info" style={{ marginBottom: '1.5rem' }}>
        ℹ️ Active items appear in the <strong>Company Profile PDF</strong>. Turn the whole section on or off in <strong>Profile Settings</strong>.
      </div>

      <input className="input" placeholder="🔍 Search by name or category…" value={filter} onChange={e => setFilter(e.target.value)} style={{ maxWidth: 360, marginBottom: '1rem' }} />

      <div className="card">
        {loading ? <div className="page-loading" style={{ minHeight: 200 }}><div className="spinner" /></div> : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead><tr><th></th><th>Equipment</th><th>Category</th><th>Qty</th><th>Remarks</th><th>In PDF</th><th>Actions</th></tr></thead>
              <tbody>
                {shown.map(t => (
                  <tr key={t._id} style={{ opacity: t.isActive ? 1 : 0.5 }}>
                    <td style={{ fontSize: '1.4rem', textAlign: 'center' }}>{t.icon}</td>
                    <td style={{ color: 'var(--white)', fontWeight: 600 }}>{t.name}</td>
                    <td style={{ color: 'var(--smoke)', fontSize: '0.85rem' }}>{t.category}</td>
                    <td><span style={{ fontFamily: 'Barlow Condensed,sans-serif', fontSize: '1.3rem', fontWeight: 800, color: 'var(--vke-blue)' }}>{t.quantity}</span></td>
                    <td style={{ color: 'var(--smoke)', fontSize: '0.82rem' }}>{t.note}</td>
                    <td><button className="btn-sm ghost" onClick={() => toggleActive(t)}>{t.isActive ? '✅ Shown' : '🚫 Hidden'}</button></td>
                    <td><div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn-sm ghost" onClick={() => openEdit(t)}>✏️ Edit</button>
                      <button className="btn-sm danger" onClick={() => remove(t)}>🗑</button>
                    </div></td>
                  </tr>
                ))}
                {shown.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--smoke)' }}>{tools.length ? 'No match.' : 'No tools added yet. Click “+ Add Tool”.'}</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && closeModal()}>
          <div className="modal" style={{ maxWidth: 500 }}>
            <div className="modal-header">
              <h3>{modal === 'add' ? 'Add Tool / Tackle' : 'Edit Tool / Tackle'}</h3>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-field">
                <label>Icon</label>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {ICONS.map(ic => (
                    <button key={ic} type="button" onClick={() => setForm(f => ({ ...f, icon: ic }))}
                      style={{ width: 38, height: 38, fontSize: '1.2rem', background: form.icon === ic ? 'rgba(41,169,225,0.2)' : 'rgba(255,255,255,0.05)', border: `1px solid ${form.icon === ic ? 'var(--vke-blue)' : 'rgba(255,255,255,0.1)'}`, borderRadius: 6, cursor: 'pointer' }}>{ic}</button>
                  ))}
                </div>
              </div>
              <div className="form-field">
                <label>Equipment name <span className="req">*</span></label>
                <input className="input" value={form.name} maxLength={120} placeholder="e.g. Pipe Threading Machine" onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: '0.8rem' }}>
                <div className="form-field">
                  <label>Category</label>
                  <input className="input" list="tool-cats" value={form.category} maxLength={60} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} />
                  <datalist id="tool-cats">{cats.map(c => <option key={c} value={c} />)}</datalist>
                </div>
                <div className="form-field">
                  <label>Quantity</label>
                  <input className="input" type="number" min="0" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} />
                </div>
              </div>
              <div className="form-field">
                <label>Remarks (optional)</label>
                <input className="input" value={form.note || ''} maxLength={200} placeholder="e.g. up to 4 inch pipes" onChange={e => setForm(f => ({ ...f, note: e.target.value }))} />
              </div>
              <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', color: 'var(--ash)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                <input type="checkbox" checked={!!form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} /> Show in company profile
              </label>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button className="btn-sm primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
                <button className="btn-sm ghost" onClick={closeModal}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
