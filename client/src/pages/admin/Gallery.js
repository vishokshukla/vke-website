import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LazyImage from '../../components/LazyImage';

const CATEGORIES = ['general','site','team','equipment','installation','completed'];

export default function AdminGallery() {
  const { authFetch } = useAuth();
  const [images, setImages]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress]  = useState({ done:0, total:0 });
  const [alert, setAlert]     = useState(null);
  const [editModal, setEditModal] = useState(null);
  const [editForm, setEditForm]   = useState({ caption:'', category:'general', order:0 });
  const [saving, setSaving]   = useState(false);
  const fileRef = useRef();

  const showAlert = (type, msg) => { setAlert({ type, msg }); setTimeout(() => setAlert(null), 4000); };

  const load = useCallback(async () => {
    setLoading(true);
    const { ok, data } = await authFetch('/api/admin/gallery');
    if (ok) setImages(data.data);
    setLoading(false);
  }, [authFetch]);

  useEffect(() => { load(); }, [load]);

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

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files).filter(f => f.type.startsWith('image/'));
    if (!files.length) return;
    setUploading(true); setProgress({ done:0, total:files.length });
    let done = 0; const failed = [];

    for (const file of files) {
      try {
        const reader = new FileReader();
        const dataUrl = await new Promise((res, rej) => { reader.onload=e=>res(e.target.result); reader.onerror=rej; reader.readAsDataURL(file); });
        const compressed = await compressImage(dataUrl, 1200, 0.82);
        const caption = file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ');
        const { ok } = await authFetch('/api/images/gallery', {
          method: 'POST',
          body: JSON.stringify({ data: compressed, caption, category:'general', mimeType:'image/jpeg' }),
        });
        if (!ok) failed.push(file.name);
      } catch(err) { failed.push(file.name); }
      done++; setProgress({ done, total: files.length });
    }

    setUploading(false); setProgress({ done:0, total:0 });
    if (failed.length) showAlert('warning', `Uploaded ${files.length-failed.length}. Failed: ${failed.join(', ')}`);
    else showAlert('success', `✅ ${files.length} image${files.length>1?'s':''} uploaded!`);
    load(); e.target.value = '';
  };

  const openEdit = (img) => { setEditModal(img); setEditForm({ caption:img.caption||'', category:img.category||'general', order:img.order||0 }); };

  const saveEdit = async () => {
    setSaving(true);
    const { ok } = await authFetch(`/api/images/${editModal._id}`, { method:'PUT', body:JSON.stringify(editForm) });
    if (ok) { showAlert('success','Updated'); setEditModal(null); load(); }
    else showAlert('error','Failed to update');
    setSaving(false);
  };

  const deleteImage = async (id, caption) => {
    if (!window.confirm(`Delete "${caption||'this image'}"?`)) return;
    const { ok } = await authFetch(`/api/images/${id}`, { method:'DELETE' });
    if (ok) { showAlert('success','Deleted'); load(); }
    else showAlert('error','Failed to delete');
  };

  const totalSize = images.reduce((s,i) => s + (i.sizeBytes||0), 0);

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem', flexWrap:'wrap', gap:'1rem' }}>
        <div>
          <div className="section-eyebrow">Manage</div>
          <h1 style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'2rem', fontWeight:700, textTransform:'uppercase', color:'var(--white)', margin:0 }}>
            Gallery Images <span style={{ color:'var(--smoke)', fontSize:'1.2rem' }}>({images.length})</span>
          </h1>
        </div>
        <div style={{ display:'flex', gap:'0.75rem', alignItems:'center' }}>
          <span style={{ fontSize:'0.78rem', color:'var(--smoke)' }}>{(totalSize/1024/1024).toFixed(1)} MB used</span>
          <input ref={fileRef} type="file" accept="image/*" multiple style={{ display:'none' }} onChange={handleFiles} />
          <button className="btn-primary" onClick={() => fileRef.current.click()} disabled={uploading}
            style={{ clipPath:'none', borderRadius:4, padding:'0.7rem 1.5rem' }}>
            {uploading ? `⏳ ${progress.done}/${progress.total} uploading...` : '📤 Upload Images'}
          </button>
        </div>
      </div>

      {alert && <div className={`alert ${alert.type}`}>{alert.msg}</div>}

      <div className="alert info" style={{ marginBottom:'1.5rem' }}>
        📸 <strong>Standalone gallery images</strong> — appear in the Gallery page without being linked to any project.
        Images are stored in a <strong>separate Image collection</strong> in MongoDB (not embedded in documents).
        Also add project images via <Link to="/admin/projects" style={{color:'var(--vke-blue)'}}>Admin → Projects → Images</Link>.
      </div>

      {loading ? (
        <div className="page-loading" style={{minHeight:200}}><div className="spinner"/></div>
      ) : images.length === 0 ? (
        <div className="card" style={{ textAlign:'center', padding:'4rem 2rem' }}>
          <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>📷</div>
          <h3 style={{ fontFamily:'Barlow Condensed,sans-serif', color:'var(--white)', textTransform:'uppercase', marginBottom:'0.75rem' }}>No Gallery Images Yet</h3>
          <p style={{ color:'var(--smoke)', marginBottom:'1.5rem' }}>Click "Upload Images" to add photos. Select multiple files at once.</p>
          <button className="btn-primary" onClick={() => fileRef.current.click()} style={{ clipPath:'none', borderRadius:4 }}>📤 Upload Images</button>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:'1rem' }}>
          {images.map(img => (
            <div key={img._id} className="card" style={{ overflow:'hidden' }}>
              <div style={{ position:'relative', aspectRatio:'4/3' }}>
                <LazyImage imageId={img._id} alt={img.caption} style={{ width:'100%', height:'100%' }} />
                <div style={{ position:'absolute', top:6, right:6 }}>
                  <span style={{ background:'rgba(0,0,0,0.7)', color:'#fff', fontSize:'0.62rem', padding:'2px 7px', borderRadius:10, fontFamily:'Barlow Condensed,sans-serif', textTransform:'uppercase' }}>
                    {img.category}
                  </span>
                </div>
              </div>
              <div style={{ padding:'0.75rem' }}>
                <div style={{ color:'var(--ash)', fontSize:'0.82rem', fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', marginBottom:'0.35rem' }}>
                  {img.caption || <span style={{ color:'var(--smoke)', fontStyle:'italic' }}>No caption</span>}
                </div>
                <div style={{ fontSize:'0.7rem', color:'var(--smoke)', marginBottom:'0.6rem' }}>
                  {img.sizeBytes ? `${Math.round(img.sizeBytes/1024)}KB` : ''} · {new Date(img.createdAt).toLocaleDateString('en-IN')}
                </div>
                <div style={{ display:'flex', gap:'0.4rem' }}>
                  <button className="btn-sm ghost" style={{ flex:1, justifyContent:'center' }} onClick={() => openEdit(img)}>✏️ Edit</button>
                  <button className="btn-sm danger" onClick={() => deleteImage(img._id, img.caption)}>🗑</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editModal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setEditModal(null)}>
          <div className="modal" style={{ maxWidth:460 }}>
            <div className="modal-header">
              <h3>✏️ Edit Image</h3>
              <button className="modal-close" onClick={() => setEditModal(null)}>×</button>
            </div>
            <div className="modal-body">
              <div style={{ marginBottom:'1rem', borderRadius:6, overflow:'hidden', aspectRatio:'16/9', background:'#000' }}>
                <LazyImage imageId={editModal._id} alt="" style={{ width:'100%', height:'100%', objectFit:'contain' }} />
              </div>
              <div className="form-field">
                <label>Caption</label>
                <input className="input" placeholder="Describe this photo..." value={editForm.caption}
                  onChange={e => setEditForm(f => ({ ...f, caption: e.target.value }))} />
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                <div className="form-field">
                  <label>Category</label>
                  <select className="input" value={editForm.category} onChange={e => setEditForm(f => ({ ...f, category: e.target.value }))}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-field">
                  <label>Display Order</label>
                  <input className="input" type="number" value={editForm.order}
                    onChange={e => setEditForm(f => ({ ...f, order: parseInt(e.target.value)||0 }))} />
                  <div style={{ fontSize:'0.7rem', color:'var(--smoke)', marginTop:3 }}>Lower = shows first</div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-sm danger" onClick={() => { deleteImage(editModal._id, editModal.caption); setEditModal(null); }}>🗑 Delete</button>
              <button className="btn-sm ghost" onClick={() => setEditModal(null)}>Cancel</button>
              <button className="btn-sm primary" onClick={saveEdit} disabled={saving}>{saving?'Saving...':'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
