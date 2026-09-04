import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function FeaturedProjects() {
  const { authFetch } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [alert, setAlert]       = useState(null);
  const [search, setSearch]     = useState('');
  const [toggling, setToggling] = useState(null);

  const showAlert = (type, msg) => { setAlert({ type, msg }); setTimeout(() => setAlert(null), 3500); };

  const load = useCallback(async () => {
    setLoading(true);
    const { ok, data } = await authFetch('/api/admin/projects');
    if (ok) setProjects(data.data);
    setLoading(false);
  }, [authFetch]);

  useEffect(() => { load(); }, [load]);

  const toggleFeatured = async (p) => {
    setToggling(p._id);
    const { ok } = await authFetch(`/api/admin/projects/${p._id}/feature`, {
      method: 'PUT',
      body: JSON.stringify({ isFeatured: !p.isFeatured }),
    });
    if (ok) {
      setProjects(prev => prev.map(x => x._id === p._id ? { ...x, isFeatured: !x.isFeatured } : x));
      showAlert('success', p.isFeatured ? `"${p.name}" removed from home page` : `"${p.name}" added to home page`);
    } else showAlert('error', 'Failed to update');
    setToggling(null);
  };

  const featured  = projects.filter(p => p.isFeatured);
  const remaining = projects.filter(p => !p.isFeatured && (!search || p.name.toLowerCase().includes(search.toLowerCase()) || p.location.toLowerCase().includes(search.toLowerCase())));

  const STATUS_COLORS = { completed: 'badge-converted', ongoing: 'badge-progress', upcoming: 'badge-medium' };

  const ProjectRow = ({ p }) => (
    <div style={{ display:'flex', alignItems:'center', gap:'1rem', padding:'0.85rem 1.2rem', background:'rgba(255,255,255,0.02)', borderBottom:'1px solid rgba(255,255,255,0.05)', flexWrap:'wrap' }}>
      <div style={{ width:36, height:36, background:'rgba(41,169,225,0.1)', border:'1px solid rgba(41,169,225,0.2)', borderRadius:4, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Barlow Condensed,sans-serif', fontWeight:800, fontSize:'0.8rem', color:'var(--vke-blue)', flexShrink:0 }}>
        {String(p.no).padStart(2,'0')}
      </div>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ color:'var(--white)', fontWeight:600, fontSize:'0.92rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{p.name}</div>
        <div style={{ color:'var(--smoke)', fontSize:'0.75rem', marginTop:2 }}>📍 {p.location} · {p.system?.substring(0,50)}{p.system?.length>50?'...':''}</div>
      </div>
      <span className={`badge ${STATUS_COLORS[p.status]}`}>{p.status}</span>
      <button
        className={`btn-sm ${p.isFeatured ? 'danger' : 'primary'}`}
        onClick={() => toggleFeatured(p)}
        disabled={toggling === p._id}
        style={{ minWidth:120, justifyContent:'center' }}>
        {toggling === p._id ? '⏳ ...' : p.isFeatured ? '✕ Remove' : '⭐ Feature'}
      </button>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom:'1.5rem' }}>
        <div className="section-eyebrow">Home Page</div>
        <h1 style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'2rem', fontWeight:700, textTransform:'uppercase', color:'var(--white)', margin:0 }}>
          Featured Projects
        </h1>
      </div>

      {alert && <div className={`alert ${alert.type}`}>{alert.msg}</div>}

      <div className="alert info" style={{ marginBottom:'1.5rem' }}>
        ℹ️ Featured projects appear in the <strong>Projects section on the Home page</strong>. Select up to 6 for best display. Changes take effect immediately on the website.
      </div>

      {loading ? (
        <div className="page-loading" style={{minHeight:200}}><div className="spinner"/></div>
      ) : (
        <>
          {/* Currently featured */}
          <div className="card" style={{ marginBottom:'1.5rem' }}>
            <div className="card-header">
              <span className="card-title">⭐ Currently Featured ({featured.length})</span>
              {featured.length > 6 && <span className="badge badge-urgent">Too many — max 6 recommended</span>}
            </div>
            {featured.length === 0 ? (
              <div style={{ padding:'2rem', textAlign:'center', color:'var(--smoke)', fontStyle:'italic' }}>
                No featured projects yet. Feature some from the list below.
              </div>
            ) : (
              <div>
                {featured.map(p => <ProjectRow key={p._id} p={p} />)}
              </div>
            )}
          </div>

          {/* All projects to choose from */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">All Projects</span>
              <input className="input" style={{ maxWidth:260, padding:'0.35rem 0.7rem', fontSize:'0.82rem' }}
                placeholder="🔍 Search projects..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div>
              {remaining.map(p => <ProjectRow key={p._id} p={p} />)}
              {remaining.length === 0 && (
                <div style={{ padding:'2rem', textAlign:'center', color:'var(--smoke)' }}>
                  {search ? 'No projects match your search' : 'All projects are already featured'}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
