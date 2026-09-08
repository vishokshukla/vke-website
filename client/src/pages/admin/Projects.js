import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LazyImage from '../../components/LazyImage';

const TAGS     = ['hydrant','sprinkler','alarm','fabrication','exhaust','fire-door'];
const STATUSES = ['completed','ongoing','upcoming'];
const EMPTY    = { name:'', location:'', mapLink:'', system:'', tags:[], status:'completed', year:'', client:'', value:'', description:'' };

export default function AdminProjects() {
  const { authFetch } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(null);
  const [form, setForm]         = useState(EMPTY);
  const [saving, setSaving]     = useState(false);
  const [alert, setAlert]       = useState(null);
  const [search, setSearch]     = useState('');
  const [imgProject, setImgProject] = useState(null);
  const [imgList, setImgList]       = useState([]);
  const [uploading, setUploading]   = useState(false);
  const fileRef = useRef();

  const showAlert = (type, msg) => { setAlert({ type, msg }); setTimeout(() => setAlert(null), 3500); };

  const load = useCallback(async () => {
    setLoading(true);
    const { ok, data } = await authFetch('/api/admin/projects');
    if (ok) setProjects(data.data);
    setLoading(false);
  }, [authFetch]);

  useEffect(() => { load(); }, [load]);

  const loadImages = useCallback(async (projectId) => {
    const { ok, data } = await authFetch(`/api/admin/projects/${projectId}/images`);
    if (ok) setImgList(data.data);
  }, [authFetch]);

  const openAdd  = () => { setForm(EMPTY); setModal('add'); };
  const openEdit = (p) => { setForm({ ...p, tags:p.tags||[], year:p.year||'', mapLink:p.mapLink||'', description:p.description||'' }); setModal('edit'); };
  const openImages = async (p) => { setImgProject(p); await loadImages(p._id); setModal('images'); };
  const closeModal = () => { setModal(null); setForm(EMPTY); setImgProject(null); setImgList([]); };
  const toggleTag  = (tag) => setForm(f => ({ ...f, tags: f.tags.includes(tag) ? f.tags.filter(t=>t!==tag) : [...f.tags, tag] }));

  const save = async () => {
    if (!form.name.trim() || !form.location.trim() || !form.system.trim()) {
      showAlert('error', 'Name, location and system are required'); return;
    }
    setSaving(true);
    const isEdit = modal === 'edit';
    const { ok } = await authFetch(
      isEdit ? `/api/admin/projects/${form._id}` : '/api/admin/projects',
      { method: isEdit ? 'PUT' : 'POST', body: JSON.stringify(form) }
    );
    if (ok) { showAlert('success', isEdit ? 'Project updated' : 'Project added'); closeModal(); load(); }
    else showAlert('error', 'Failed to save project');
    setSaving(false);
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    await authFetch(`/api/admin/projects/${id}`, { method:'DELETE' });
    showAlert('success', 'Project deleted'); load();
  };

  // Upload image to Image collection via /api/images/project/:id
  const handleImageFile = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      if (!file.type.startsWith('image/')) { showAlert('error', `${file.name} is not an image`); return; }
      const reader = new FileReader();
      reader.onload = async (ev) => {
        // Compress before upload
        const compressed = await compressImage(ev.target.result, 1200, 0.82);
        setUploading(true);
        const { ok } = await authFetch(`/api/images/project/${imgProject._id}`, {
          method: 'POST',
          body: JSON.stringify({
            data: compressed,
            mimeType: 'image/jpeg',
            caption: file.name.replace(/\.[^.]+$/, ''),
            showInGallery: true,
          }),
        });
        if (ok) { showAlert('success', 'Image uploaded'); await loadImages(imgProject._id); }
        else showAlert('error', 'Upload failed');
        setUploading(false);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const compressImage = (dataUrl, maxDim, quality) => new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const r = Math.min(maxDim/width, maxDim/height);
        width = Math.round(width*r); height = Math.round(height*r);
      }
      const c = document.createElement('canvas');
      c.width = width; c.height = height;
      c.getContext('2d').drawImage(img, 0, 0, width, height);
      resolve(c.toDataURL('image/jpeg', quality));
    };
    img.src = dataUrl;
  });

  const updateImage = async (imgId, updates) => {
    const { ok } = await authFetch(`/api/images/${imgId}`, { method:'PUT', body:JSON.stringify(updates) });
    if (ok) await loadImages(imgProject._id);
    else showAlert('error', 'Failed to update image');
  };

  const deleteImage = async (imgId) => {
    if (!window.confirm('Delete this image?')) return;
    const { ok } = await authFetch(`/api/images/${imgId}`, { method:'DELETE' });
    if (ok) { showAlert('success', 'Image deleted'); await loadImages(imgProject._id); }
    else showAlert('error', 'Failed to delete');
  };

  const filtered = projects.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.location.toLowerCase().includes(search.toLowerCase())
  );
  const STATUS_COLORS = { completed:'badge-converted', ongoing:'badge-progress', upcoming:'badge-medium' };

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem', flexWrap:'wrap', gap:'1rem' }}>
        <div>
          <div className="section-eyebrow">Manage</div>
          <h1 style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'2rem', fontWeight:700, textTransform:'uppercase', color:'var(--white)', margin:0 }}>
            Projects <span style={{ color:'var(--smoke)', fontSize:'1.2rem' }}>({projects.length})</span>
          </h1>
        </div>
        <button className="btn-primary" onClick={openAdd} style={{ clipPath:'none', borderRadius:4 }}>+ Add Project</button>
      </div>

      {alert && <div className={`alert ${alert.type}`}>{alert.msg}</div>}

      <div style={{ marginBottom:'1rem' }}>
        <input className="input" style={{ maxWidth:300 }} placeholder="🔍 Search projects..." value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      <div className="card">
        {loading ? <div className="page-loading" style={{minHeight:200}}><div className="spinner"/></div> : (
          <div style={{ overflowX:'auto' }}>
            <table className="data-table">
              <thead><tr><th>#</th><th>Project Name</th><th>Location</th><th>System</th><th>Status</th><th>Images</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p._id}>
                    <td style={{ color:'var(--vke-blue)', fontFamily:'Barlow Condensed,sans-serif', fontWeight:700 }}>{String(p.no).padStart(2,'0')}</td>
                    <td>
                      <div style={{ color:'var(--white)', fontWeight:600 }}>{p.name}</div>
                      {p.year && <div style={{ fontSize:'0.72rem', color:'var(--smoke)' }}>{p.year}</div>}
                    </td>
                    <td>{p.location}</td>
                    <td style={{ maxWidth:200, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{p.system}</td>
                    <td><span className={`badge ${STATUS_COLORS[p.status]}`}>{p.status}</span></td>
                    <td>
                      <button className="btn-sm ghost" onClick={() => openImages(p)}>
                        🖼 Images {p.imageCount > 0 && <span style={{ background:'var(--vke-blue)', color:'#fff', borderRadius:10, fontSize:'0.65rem', padding:'1px 6px', marginLeft:4 }}>{p.imageCount}</span>}
                      </button>
                    </td>
                    <td>
                      <div style={{ display:'flex', gap:'0.5rem' }}>
                        <Link to={`/projects/${p._id}`} className="btn-sm ghost" target="_blank">👁 View</Link>
                        <button className="btn-sm ghost" onClick={() => openEdit(p)}>✏️ Edit</button>
                        <button className="btn-sm danger" onClick={() => remove(p._id)}>🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={7} style={{textAlign:'center',padding:'3rem',color:'var(--smoke)'}}>No projects found</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {(modal === 'add' || modal === 'edit') && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && closeModal()}>
          <div className="modal" style={{ maxWidth:700 }}>
            <div className="modal-header">
              <h3>{modal==='add' ? 'Add New Project' : 'Edit Project'}</h3>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
            <div className="modal-body" style={{ maxHeight:'75vh', overflowY:'auto' }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                <div className="form-field" style={{ gridColumn:'1/-1' }}>
                  <label>Project Name <span className="req">*</span></label>
                  <input className="input" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="e.g. City Hospital Lucknow" />
                </div>
                <div className="form-field">
                  <label>Location <span className="req">*</span></label>
                  <input className="input" value={form.location} onChange={e=>setForm(f=>({...f,location:e.target.value}))} placeholder="City, District" />
                </div>
                <div className="form-field">
                  <label>Status</label>
                  <select className="input" value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
                    {STATUSES.map(s=><option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-field" style={{ gridColumn:'1/-1' }}>
                  <label>System Installed <span className="req">*</span></label>
                  <input className="input" value={form.system} onChange={e=>setForm(f=>({...f,system:e.target.value}))} placeholder="e.g. Fire Hydrant and Sprinkler System" />
                </div>
                <div className="form-field">
                  <label>Client Name</label>
                  <input className="input" value={form.client||''} onChange={e=>setForm(f=>({...f,client:e.target.value}))} placeholder="Optional" />
                </div>
                <div className="form-field">
                  <label>Year</label>
                  <input className="input" type="number" value={form.year||''} onChange={e=>setForm(f=>({...f,year:e.target.value}))} placeholder="2024" />
                </div>
                <div className="form-field">
                  <label>Contract Value</label>
                  <input className="input" value={form.value||''} onChange={e=>setForm(f=>({...f,value:e.target.value}))} placeholder="e.g. ₹15 Lakhs" />
                </div>
                <div className="form-field">
                  <label>Google Maps Link</label>
                  <input className="input" value={form.mapLink||''} onChange={e=>setForm(f=>({...f,mapLink:e.target.value}))} placeholder="https://maps.google.com/..." />
                </div>
                <div className="form-field" style={{ gridColumn:'1/-1' }}>
                  <label>Detailed Description</label>
                  <textarea className="input" rows={4} value={form.description||''} onChange={e=>setForm(f=>({...f,description:e.target.value}))} placeholder="Describe scope, challenges, solutions..." />
                </div>
                <div className="form-field" style={{ gridColumn:'1/-1' }}>
                  <label>Tags</label>
                  <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap', marginTop:'0.3rem' }}>
                    {TAGS.map(t=>(
                      <button key={t} type="button" className="btn-sm"
                        style={{ background:form.tags?.includes(t)?'var(--vke-blue)':'transparent', borderColor:form.tags?.includes(t)?'var(--vke-blue)':'rgba(255,255,255,0.2)', color:'var(--white)' }}
                        onClick={()=>toggleTag(t)}>{t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-sm ghost" onClick={closeModal}>Cancel</button>
              <button className="btn-sm primary" onClick={save} disabled={saving}>{saving?'Saving...':'Save Project'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Images Modal */}
      {modal === 'images' && imgProject && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && closeModal()}>
          <div className="modal" style={{ maxWidth:820 }}>
            <div className="modal-header">
              <h3>🖼 Images — {imgProject.name}</h3>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
            <div className="modal-body" style={{ maxHeight:'78vh', overflowY:'auto' }}>
              {/* Upload zone */}
              <div style={{ marginBottom:'1.5rem', padding:'1.2rem', background:'rgba(41,169,225,0.05)', border:'2px dashed rgba(41,169,225,0.3)', borderRadius:6, textAlign:'center' }}>
                <input ref={fileRef} type="file" accept="image/*" multiple style={{ display:'none' }} onChange={handleImageFile} />
                <button className="btn-sm primary" onClick={() => fileRef.current.click()} disabled={uploading}>
                  {uploading ? '⏳ Uploading...' : '📤 Upload Images'}
                </button>
                <p style={{ color:'var(--smoke)', fontSize:'0.75rem', marginTop:'0.5rem' }}>
                  JPG, PNG, WEBP · Multiple files · Auto-compressed to 1200px JPEG · Stored separately from project data
                </p>
              </div>

              {imgList.length === 0 ? (
                <p style={{ color:'var(--smoke)', textAlign:'center', padding:'2rem', fontStyle:'italic' }}>No images yet. Upload above.</p>
              ) : (
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(190px,1fr))', gap:'1rem' }}>
                  {imgList.map(img => (
                    <div key={img._id} style={{ background:'var(--steel)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:6, overflow:'hidden' }}>
                      <div style={{ position:'relative', aspectRatio:'4/3' }}>
                        <LazyImage imageId={img._id} alt={img.caption}
                          style={{ width:'100%', height:'100%' }} />
                        {img.isProjectLogo && (
                          <span style={{ position:'absolute', top:5, left:5, background:'var(--gold)', color:'#000', fontSize:'0.6rem', fontWeight:700, padding:'2px 6px', borderRadius:3 }}>LOGO</span>
                        )}
                        {!img.showInGallery && (
                          <span style={{ position:'absolute', top:5, right:5, background:'rgba(239,68,68,0.85)', color:'#fff', fontSize:'0.6rem', fontWeight:700, padding:'2px 6px', borderRadius:3 }}>NOT IN GALLERY</span>
                        )}
                      </div>
                      <div style={{ padding:'0.7rem' }}>
                        <input className="input" style={{ fontSize:'0.78rem', padding:'0.4rem 0.6rem', marginBottom:'0.5rem' }}
                          placeholder="Caption..." value={img.caption||''}
                          onChange={e => updateImage(img._id, { caption: e.target.value })} />
                        <div style={{ display:'flex', flexDirection:'column', gap:'0.35rem' }}>
                          <label style={{ display:'flex', alignItems:'center', gap:'0.5rem', fontSize:'0.78rem', color:'var(--smoke)', cursor:'pointer' }}>
                            <input type="checkbox" checked={!!img.isProjectLogo}
                              onChange={e => updateImage(img._id, { isProjectLogo: e.target.checked })} />
                            Project Logo
                          </label>
                          <label style={{ display:'flex', alignItems:'center', gap:'0.5rem', fontSize:'0.78rem', color:'var(--smoke)', cursor:'pointer' }}>
                            <input type="checkbox" checked={img.showInGallery !== false}
                              onChange={e => updateImage(img._id, { showInGallery: e.target.checked })} />
                            Show in Gallery
                          </label>
                          <button className="btn-sm danger" style={{ marginTop:'0.2rem' }} onClick={() => deleteImage(img._id)}>🗑 Delete</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <div style={{ fontSize:'0.78rem', color:'var(--smoke)', flex:1 }}>
                {imgList.length} image{imgList.length!==1?'s':''} · stored in separate Image collection
              </div>
              <button className="btn-sm primary" onClick={closeModal}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
