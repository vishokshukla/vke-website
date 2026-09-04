import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';

const ICONS = ['🔔','🚒','💧','🧯','🌬️','🚪','☁️','🌊','⚗️','⚙️','🏗️','🔧','🛡️','🔥'];
const EMPTY = { icon:'🔧', title:'', summary:'', body:'', tags:'', order:0 };

export default function AdminServices() {
  const { authFetch } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(null);
  const [form, setForm]         = useState(EMPTY);
  const [saving, setSaving]     = useState(false);
  const [alert, setAlert]       = useState(null);
  const [expandedBody, setExpandedBody] = useState(null);

  const showAlert = (type, msg) => { setAlert({type,msg}); setTimeout(()=>setAlert(null),3500); };

  const load = useCallback(async () => {
    setLoading(true);
    const { ok, data } = await authFetch('/api/services');
    if (ok) setServices(data.data);
    setLoading(false);
  }, [authFetch]);

  useEffect(() => { load(); }, [load]);

  const openAdd  = () => { setForm({...EMPTY, order: services.length+1}); setModal('add'); };
  const openEdit = (s) => { setForm({...s, tags: Array.isArray(s.tags) ? s.tags.join(', ') : (s.tags||'')}); setModal('edit'); };
  const closeModal = () => { setModal(null); setForm(EMPTY); };

  const save = async () => {
    if (!form.title.trim() || !form.summary.trim()) { showAlert('error','Title and summary are required'); return; }
    setSaving(true);
    const payload = {
      ...form,
      tags: form.tags ? form.tags.split(',').map(t=>t.trim()).filter(Boolean) : [],
    };
    const isEdit = modal === 'edit';
    const { ok } = await authFetch(
      isEdit ? `/api/services/${form._id}` : '/api/services',
      { method: isEdit ? 'PUT' : 'POST', body: JSON.stringify(payload) }
    );
    if (ok) { showAlert('success', isEdit ? 'Service updated' : 'Service added'); closeModal(); load(); }
    else showAlert('error', 'Failed to save service');
    setSaving(false);
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this service?')) return;
    await authFetch(`/api/services/${id}`, { method:'DELETE' });
    showAlert('success','Service deleted');
    load();
  };

  const moveOrder = async (svc, dir) => {
    await authFetch(`/api/services/${svc._id}/order`, {
      method:'PUT', body: JSON.stringify({ order: svc.order + dir })
    });
    load();
  };

  const set = (f) => (e) => setForm(prev => ({...prev, [f]: e.target.value}));

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem', flexWrap:'wrap', gap:'1rem' }}>
        <div>
          <div className="section-eyebrow">Manage</div>
          <h1 style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'2rem', fontWeight:700, textTransform:'uppercase', color:'var(--white)', margin:0 }}>
            Services <span style={{ color:'var(--smoke)', fontSize:'1.2rem' }}>({services.length})</span>
          </h1>
        </div>
        <button className="btn-primary" onClick={openAdd} style={{ clipPath:'none', borderRadius:4 }}>+ Add Service</button>
      </div>

      {alert && <div className={`alert ${alert.type}`}>{alert.msg}</div>}

      <div className="alert info" style={{ marginBottom:'1.5rem' }}>
        ℹ️ Services added here will automatically appear on the public <strong>Services</strong> page of the website.
      </div>

      {loading ? (
        <div className="page-loading" style={{minHeight:200}}><div className="spinner"/></div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          {services.length === 0 && (
            <div className="card" style={{ padding:'3rem', textAlign:'center', color:'var(--smoke)' }}>
              No services yet. Click "Add Service" to create your first one.
            </div>
          )}
          {services.map((s, idx) => (
            <div key={s._id} className="card" style={{ borderLeft:`3px solid var(--vke-blue)` }}>
              <div style={{ display:'flex', alignItems:'flex-start', gap:'1rem', padding:'1.2rem 1.5rem' }}>
                {/* Icon + order */}
                <div style={{ textAlign:'center', flexShrink:0 }}>
                  <div style={{ fontSize:'2rem', marginBottom:'0.3rem' }}>{s.icon}</div>
                  <div style={{ display:'flex', flexDirection:'column', gap:'2px' }}>
                    <button className="btn-sm ghost" onClick={()=>moveOrder(s,-1)} disabled={idx===0} style={{ padding:'0.1rem 0.4rem', fontSize:'0.7rem' }}>▲</button>
                    <button className="btn-sm ghost" onClick={()=>moveOrder(s,1)} disabled={idx===services.length-1} style={{ padding:'0.1rem 0.4rem', fontSize:'0.7rem' }}>▼</button>
                  </div>
                </div>

                {/* Content */}
                <div style={{ flex:1 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', flexWrap:'wrap', marginBottom:'0.3rem' }}>
                    <span style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'1.1rem', fontWeight:700, textTransform:'uppercase', color:'var(--white)' }}>{s.title}</span>
                    {s.tags?.map(t=><span key={t} className="badge badge-medium">{t}</span>)}
                  </div>
                  <div style={{ color:'var(--vke-blue-light)', fontSize:'0.88rem', fontStyle:'italic', marginBottom:'0.4rem' }}>{s.summary}</div>
                  {s.body && (
                    <>
                      <div style={{ color:'var(--smoke)', fontSize:'0.82rem', lineHeight:1.6,
                        maxHeight: expandedBody===s._id ? 'none' : '3.2rem',
                        overflow: expandedBody===s._id ? 'visible' : 'hidden',
                        display:'-webkit-box', WebkitLineClamp: expandedBody===s._id ? 'unset' : 2,
                        WebkitBoxOrient:'vertical',
                      }}>
                        {s.body}
                      </div>
                      <button onClick={()=>setExpandedBody(expandedBody===s._id?null:s._id)}
                        style={{ background:'none', border:'none', color:'var(--vke-blue)', fontSize:'0.75rem', cursor:'pointer', marginTop:'0.25rem', fontFamily:'Barlow Condensed,sans-serif', letterSpacing:'0.06em' }}>
                        {expandedBody===s._id ? '▲ Show less' : '▼ Read more'}
                      </button>
                    </>
                  )}
                </div>

                {/* Actions */}
                <div style={{ display:'flex', gap:'0.5rem', flexShrink:0 }}>
                  <button className="btn-sm ghost" onClick={()=>openEdit(s)}>✏️ Edit</button>
                  <button className="btn-sm danger" onClick={()=>remove(s._id)}>🗑</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {modal && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&closeModal()}>
          <div className="modal" style={{ maxWidth:680 }}>
            <div className="modal-header">
              <h3>{modal==='add'?'Add New Service':'Edit Service'}</h3>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
            <div className="modal-body" style={{ maxHeight:'75vh', overflowY:'auto' }}>
              {/* Icon picker */}
              <div className="form-field">
                <label>Icon</label>
                <div style={{ display:'flex', gap:'0.4rem', flexWrap:'wrap', marginBottom:'0.5rem' }}>
                  {ICONS.map(ic=>(
                    <button key={ic} type="button" onClick={()=>setForm(f=>({...f,icon:ic}))}
                      style={{ width:40, height:40, fontSize:'1.3rem', background:form.icon===ic?'rgba(41,169,225,0.2)':'rgba(255,255,255,0.05)', border:`1px solid ${form.icon===ic?'var(--vke-blue)':'rgba(255,255,255,0.1)'}`, borderRadius:6, cursor:'pointer' }}>
                      {ic}
                    </button>
                  ))}
                </div>
                <input className="input" placeholder="Or paste any emoji" value={form.icon} onChange={set('icon')} style={{ maxWidth:120 }} />
              </div>

              <div className="form-field">
                <label>Service Title <span className="req">*</span></label>
                <input className="input" placeholder="e.g. FM-200 Gas Extinguishing System" value={form.title} onChange={set('title')} />
              </div>

              <div className="form-field">
                <label>Short Summary <span className="req">*</span></label>
                <input className="input" placeholder="One-line description shown in service cards" value={form.summary} onChange={set('summary')} />
              </div>

              <div className="form-field">
                <label>Full Description</label>
                <textarea className="input" rows={6} placeholder="Detailed description — shown when user clicks 'Read More'" value={form.body} onChange={set('body')} />
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                <div className="form-field">
                  <label>Tags</label>
                  <input className="input" placeholder="tag1, tag2, tag3" value={form.tags} onChange={set('tags')} />
                  <div style={{ fontSize:'0.72rem', color:'var(--smoke)', marginTop:'0.3rem' }}>Comma-separated</div>
                </div>
                <div className="form-field">
                  <label>Display Order</label>
                  <input className="input" type="number" value={form.order} onChange={set('order')} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-sm ghost" onClick={closeModal}>Cancel</button>
              <button className="btn-sm primary" onClick={save} disabled={saving}>{saving?'Saving...':'Save Service'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
