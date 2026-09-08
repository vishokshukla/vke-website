import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import './Projects.css';

const FILTERS = [
  { key:'all', label:'All Projects' },
  { key:'hydrant', label:'Fire Hydrant' },
  { key:'sprinkler', label:'Sprinkler' },
  { key:'alarm', label:'Fire Alarm' },
  { key:'fabrication', label:'Fabrication' },
  { key:'ongoing', label:'Ongoing' },
];

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('all');
  const [search, setSearch]     = useState('');

  useEffect(() => {
    fetch('/api/projects')
      .then(r => r.json())
      .then(d => { if (d.success) setProjects(d.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = projects.filter(p => {
    const matchFilter = filter === 'all' ? true
      : filter === 'ongoing' ? p.status === 'ongoing'
      : p.tags?.includes(filter);
    const q = search.toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.location.toLowerCase().includes(q) || p.system.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  return (
    <div style={{ paddingTop: 70 }}>
      <div className="page-hero">
        <div className="grid-bg" />
        <div className="container page-hero-inner">
          <div className="section-eyebrow fade-up-d1">Our Track Record</div>
          <h1 className="fade-up-d2">Completed <span>Projects</span></h1>
          <p className="fade-up-d3">Real installations across UP — metros, hospitals, universities, hotels and more</p>
        </div>
      </div>

      <div className="projects-stats-bar">
        <div className="container projects-stats-inner">
          {[
            [projects.filter(p=>p.status==='completed').length+'+','Completed'],
            [projects.filter(p=>p.status==='ongoing').length,'Ongoing'],
            ['UP','State-wide'],['27+','Years Active'],
          ].map(([n,l])=>(
            <div className="ps-stat" key={l}><span className="ps-num">{n}</span><span className="ps-label">{l}</span></div>
          ))}
        </div>
      </div>

      <section className="projects-section">
        <div className="container">
          <div className="projects-controls">
            <div className="filter-row">
              {FILTERS.map(f=>(
                <button key={f.key} className={`filter-btn ${filter===f.key?'active':''}`} onClick={()=>setFilter(f.key)}>{f.label}</button>
              ))}
            </div>
            <input className="search-input" type="text" placeholder="🔍  Search projects..." value={search} onChange={e=>setSearch(e.target.value)} />
          </div>

          <div className="results-count">
            Showing <strong>{filtered.length}</strong> of {projects.length} projects
          </div>

          {loading ? (
            <div className="page-loading"><div className="spinner"/><p>Loading projects...</p></div>
          ) : (
            <div className="projects-table-wrap">
              <table className="projects-table">
                <thead>
                  <tr><th>#</th><th>Project Name</th><th>Location</th><th>System Installed</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {filtered.map(p=>(
                    <tr key={p._id || p.no}>
                      <td className="td-no">{String(p.no).padStart(2,'0')}</td>
                      <td className="td-name"><Link to={`/projects/${p._id}`} style={{ color:'var(--white)', textDecoration:'none', fontWeight:600 }} onMouseEnter={e=>e.target.style.color='var(--vke-blue)'} onMouseLeave={e=>e.target.style.color='var(--white)'}>{p.name}</Link></td>
                      <td className="td-loc"><span className="loc-pin">📍</span>{p.location}</td>
                      <td className="td-sys">{p.system}</td>
                      <td>
                        <span className={`status-badge ${p.status}`}>
                          {p.status==='ongoing'?'● Ongoing':p.status==='upcoming'?'◌ Upcoming':'✓ Done'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filtered.length===0&&(
                    <tr><td colSpan={5} style={{textAlign:'center',padding:'3rem',color:'var(--smoke)'}}>No projects match your search.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <section style={{ background:'var(--steel-mid)', padding:'4rem 0', borderTop:'1px solid var(--steel-border)' }}>
        <div className="container" style={{ textAlign:'center' }}>
          <h2 className="section-title" style={{ marginBottom:'1rem' }}>Your Project Could Be <span>Next</span></h2>
          <p style={{ color:'var(--smoke)', fontStyle:'italic', marginBottom:'2rem' }}>Contact us to discuss your fire protection requirements</p>
          <Link to="/contact" className="btn-primary">Send an Enquiry →</Link>
        </div>
      </section>
      <Footer />
    </div>
  );
}
