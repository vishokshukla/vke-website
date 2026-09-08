import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import LazyImage from '../components/LazyImage';
import Footer from '../components/Footer';
import './ProjectDetail.css';

const STATUS_LABELS = { completed:'✅ Completed', ongoing:'🔄 Ongoing', upcoming:'📅 Upcoming' };

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [images, setImages]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch(`/api/projects/${id}`);
      const data = await res.json();
      if (data.success) {
        setProject(data.data);
        setImages(data.data.images || []);
      }
    } catch(e) {}
    setLoading(false);
  }, [id]);

  useEffect(() => { load(); }, [load]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (lightbox === null) return;
    const nonLogoImgs = images.filter(i => !i.isProjectLogo);
    const handler = (e) => {
      if (e.key === 'Escape')     setLightbox(null);
      if (e.key === 'ArrowRight') setLightbox(i => (i + 1) % nonLogoImgs.length);
      if (e.key === 'ArrowLeft')  setLightbox(i => (i + nonLogoImgs.length - 1) % nonLogoImgs.length);
    };
    window.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', handler); document.body.style.overflow = ''; };
  }, [lightbox, images]);

  if (loading) return <div className="page-loading" style={{paddingTop:120}}><div className="spinner"/><p>Loading project...</p></div>;
  if (!project) return (
    <div style={{ paddingTop:120, textAlign:'center', padding:'8rem 2rem' }}>
      <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>🔍</div>
      <h2 style={{ fontFamily:'Barlow Condensed,sans-serif', color:'var(--white)', textTransform:'uppercase' }}>Project Not Found</h2>
      <Link to="/projects" className="btn-primary" style={{ clipPath:'none', borderRadius:4, display:'inline-block', marginTop:'1.5rem' }}>← Back to Projects</Link>
    </div>
  );

  const logoImg    = images.find(i => i.isProjectLogo);
  const galleryImgs = images.filter(i => !i.isProjectLogo);

  return (
    <div style={{ paddingTop:70 }}>
      {/* Hero */}
      <div className="pd-hero">
        <div className="grid-bg" />
        <div className="container pd-hero-inner">
          <Link to="/projects" className="btn-sm ghost" style={{ marginBottom:'1.5rem', display:'inline-flex' }}>← All Projects</Link>
          <div style={{ display:'flex', alignItems:'flex-start', gap:'2rem', flexWrap:'wrap' }}>
            {logoImg && (
              <div className="pd-logo">
                <LazyImage imageId={logoImg._id} alt={project.name}
                  style={{ width:'100%', height:'100%', borderRadius:12 }} />
              </div>
            )}
            <div style={{ flex:1 }}>
              <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap', marginBottom:'0.75rem' }}>
                <span className={`badge ${project.status==='completed'?'badge-converted':project.status==='ongoing'?'badge-progress':'badge-medium'}`}>
                  {STATUS_LABELS[project.status]}
                </span>
                {project.year && <span className="badge badge-medium">📅 {project.year}</span>}
                {project.tags?.map(t => <span key={t} className="badge badge-viewed">{t}</span>)}
              </div>
              <h1 className="pd-title">{project.name}</h1>
              {project.client && <div className="pd-subtitle">Client: <strong>{project.client}</strong></div>}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <section style={{ background:'var(--steel)', padding:'3rem 0 5rem' }}>
        <div className="container pd-grid">
          {/* Left */}
          <div>
            {project.description && (
              <div className="card" style={{ marginBottom:'1.5rem' }}>
                <div className="card-header"><span className="card-title">📋 Project Description</span></div>
                <div className="card-body">
                  <p style={{ color:'var(--ash)', lineHeight:1.8, fontSize:'1rem', whiteSpace:'pre-wrap' }}>{project.description}</p>
                </div>
              </div>
            )}

            {galleryImgs.length > 0 && (
              <div className="card">
                <div className="card-header"><span className="card-title">🖼 Project Photos ({galleryImgs.length})</span></div>
                <div className="card-body">
                  <div className="pd-gallery">
                    {galleryImgs.map((img, i) => (
                      <div key={img._id} className="pd-gallery-item" onClick={() => setLightbox(i)}>
                        <LazyImage imageId={img._id} alt={img.caption || `Photo ${i+1}`}
                          style={{ width:'100%', height:'100%' }} />
                        {img.caption && <div className="pd-gallery-caption">{img.caption}</div>}
                        <div className="pd-gallery-overlay">🔍</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div>
            <div className="card" style={{ marginBottom:'1.5rem' }}>
              <div className="card-header"><span className="card-title">📊 Project Details</span></div>
              <div className="card-body" style={{ display:'flex', flexDirection:'column', gap:0 }}>
                {[
                  ['System',   project.system],
                  ['Location', project.location],
                  ['Status',   STATUS_LABELS[project.status]],
                  ['Year',     project.year || '—'],
                  ['Client',   project.client || '—'],
                  ['Value',    project.value || '—'],
                ].map(([l, v]) => (
                  <div key={l} style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', padding:'0.75rem 0', borderBottom:'1px solid rgba(255,255,255,0.05)', gap:'1rem' }}>
                    <span style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'0.68rem', letterSpacing:'0.14em', textTransform:'uppercase', color:'var(--smoke)', flexShrink:0 }}>{l}</span>
                    <span style={{ color:'var(--ash)', fontSize:'0.88rem', textAlign:'right' }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {project.mapLink && (
              <a href={project.mapLink} target="_blank" rel="noreferrer" className="card"
                style={{ display:'block', textDecoration:'none', padding:'1.2rem 1.5rem', marginBottom:'1.5rem', borderLeft:'3px solid var(--vke-blue)' }}>
                <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
                  <span style={{ fontSize:'1.8rem' }}>🗺️</span>
                  <div>
                    <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontWeight:600, color:'var(--white)', fontSize:'0.9rem', textTransform:'uppercase' }}>View on Google Maps</div>
                    <div style={{ fontSize:'0.78rem', color:'var(--smoke)', marginTop:2 }}>{project.location}</div>
                  </div>
                  <span style={{ marginLeft:'auto', color:'var(--vke-blue)' }}>→</span>
                </div>
              </a>
            )}

            <div className="card" style={{ padding:'1.5rem' }}>
              <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontWeight:600, color:'var(--white)', textTransform:'uppercase', fontSize:'0.85rem', marginBottom:'1rem' }}>Need a Similar Project?</div>
              <p style={{ color:'var(--smoke)', fontSize:'0.85rem', lineHeight:1.6, marginBottom:'1rem' }}>Contact us to discuss your fire safety requirements.</p>
              <Link to="/contact" className="btn-primary" style={{ clipPath:'none', borderRadius:4, display:'block', textAlign:'center', padding:'0.75rem' }}>Get a Quote →</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {lightbox !== null && (
        <div className="pd-lightbox" onClick={() => setLightbox(null)}>
          <button className="pd-lb-close" onClick={() => setLightbox(null)}>×</button>
          <div className="pd-lb-counter">{lightbox+1} / {galleryImgs.length}</div>
          <button className="pd-lb-prev" onClick={e=>{e.stopPropagation();setLightbox(i=>(i+galleryImgs.length-1)%galleryImgs.length)}}>‹</button>
          <div onClick={e=>e.stopPropagation()} style={{ maxWidth:'calc(100vw - 120px)', maxHeight:'calc(100vh - 120px)', position:'relative' }}>
            <LazyImage imageId={galleryImgs[lightbox]._id} alt={galleryImgs[lightbox].caption}
              style={{ maxWidth:'calc(100vw - 120px)', maxHeight:'calc(100vh - 120px)', objectFit:'contain' }} />
          </div>
          <button className="pd-lb-next" onClick={e=>{e.stopPropagation();setLightbox(i=>(i+1)%galleryImgs.length)}}>›</button>
          {galleryImgs[lightbox].caption && <div className="pd-lb-caption">{galleryImgs[lightbox].caption}</div>}
        </div>
      )}

      <Footer />
    </div>
  );
}
