import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useInView } from 'react-intersection-observer';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import LazyImage from '../components/LazyImage';
import Footer from '../components/Footer';
import './Gallery.css';

function GalleryCard({ img, index, onClick }) {
  const { ref, inView } = useInView({ triggerOnce:true, threshold:0.08 });
  return (
    <div ref={ref} className={`gc ${inView?'gc--visible':''}`}
      style={{ transitionDelay:`${(index%6)*55}ms` }}
      onClick={() => onClick(index)} role="button" tabIndex={0}
      onKeyDown={e => e.key==='Enter' && onClick(index)}>
      <div className="gc__inner">
        <LazyImage imageId={img._id} alt={img.caption||`Photo ${index+1}`}
            style={{ width:'100%', height:'100%' }} />
        <div className="gc__overlay">
          <svg className="gc__zoom" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            <line x1="11" y1="8" x2="11" y2="14"/>
            <line x1="8" y1="11" x2="14" y2="11"/>
          </svg>
        </div>
        {(img.caption || img.projectName) && (
          <div className="gc__label">{img.caption || img.projectName}</div>
        )}
      </div>
      <div className="gc__num">{String(index+1).padStart(2,'0')}</div>
    </div>
  );
}

function Lightbox({ photos, index, onClose, onPrev, onNext }) {
  const touchX = useRef(0);
  useEffect(() => {
    const h = e => {
      if (e.key==='ArrowRight') onNext();
      if (e.key==='ArrowLeft')  onPrev();
      if (e.key==='Escape')     onClose();
    };
    window.addEventListener('keydown', h);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', h); document.body.style.overflow = ''; };
  }, [onNext, onPrev, onClose]);

  const img = photos[index];
  return (
    <div className="lb"
      onClick={e => e.target===e.currentTarget && onClose()}
      onTouchStart={e => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={e => { const d = touchX.current - e.changedTouches[0].clientX; if(d>50) onNext(); else if(d<-50) onPrev(); }}>
      <button className="lb__close" onClick={onClose} aria-label="Close">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
      <div className="lb__counter">{index+1} / {photos.length}</div>
      <button className="lb__nav lb__nav--prev" onClick={onPrev} aria-label="Previous">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <div className="lb__img-wrap">
        <LazyImage imageId={img._id} alt={img.caption||`Photo ${index+1}`}
            style={{ maxWidth:'calc(100vw - 120px)', maxHeight:'calc(100vh - 160px)', objectFit:'contain' }} />
        {img.caption    && <div className="lb__caption">{img.caption}</div>}
        {img.projectName && <div className="lb__project-tag">📍 {img.projectName}</div>}
      </div>
      <button className="lb__nav lb__nav--next" onClick={onNext} aria-label="Next">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
    </div>
  );
}

export default function Gallery() {
  const { isAdmin } = useAuth();
  const [photos, setPhotos]       = useState([]);
  const [categories, setCategories] = useState(['all']);
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading]     = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [visibleCount, setVisibleCount] = useState(18);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const url = activeCategory === 'all'
        ? '/api/gallery'
        : `/api/gallery?category=${activeCategory}`;
      const res  = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setPhotos(data.data);
        if (data.categories) setCategories(data.categories);
      }
    } catch(e) { console.error('Gallery load error:', e); }
    setLoading(false);
  }, [activeCategory]);

  useEffect(() => { load(); setVisibleCount(18); }, [load]);

  const displayed = photos.slice(0, visibleCount);

  const CATEGORY_LABELS = {
    all:'All Photos', general:'General', site:'Site Work',
    team:'Team', equipment:'Equipment', installation:'Installation',
    completed:'Completed', project:'Projects',
  };

  return (
    <div style={{ paddingTop:70 }}>
      <div className="page-hero">
        <div className="grid-bg" />
        <div className="container page-hero-inner">
          <div className="section-eyebrow fade-up-d1">Our Work</div>
          <h1 className="fade-up-d2">Project <span>Gallery</span></h1>
          <p className="fade-up-d3">Real installations across Uttar Pradesh — fire hydrants, sprinklers, pump rooms &amp; more</p>
        </div>
      </div>

      {/* Stats bar */}
      <div className="gallery-statsbar">
        <div className="container gallery-statsbar__inner">
          <div className="gstat"><span className="gstat__n">{photos.length}</span><span className="gstat__l">Photos</span></div>
          <div className="gstat"><span className="gstat__n">48+</span><span className="gstat__l">Projects</span></div>
          <div className="gstat"><span className="gstat__n">UP</span><span className="gstat__l">State-wide</span></div>
          <div className="gstat"><span className="gstat__n">27+</span><span className="gstat__l">Years</span></div>
        </div>
      </div>

      <section className="gallery-section">
        <div className="container">

          {/* Admin upload button */}
          {isAdmin && (
            <div style={{ marginBottom:'1.5rem', display:'flex', alignItems:'center', gap:'1rem', flexWrap:'wrap', padding:'1rem 1.2rem', background:'rgba(41,169,225,0.06)', border:'1px solid rgba(41,169,225,0.2)', borderRadius:6 }}>
              <span style={{ fontSize:'1.2rem' }}>🛡️</span>
              <div style={{ flex:1 }}>
                <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontWeight:700, color:'var(--white)', fontSize:'0.9rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Admin — Manage Gallery</div>
                <div style={{ color:'var(--smoke)', fontSize:'0.78rem', marginTop:2 }}>Upload standalone images or manage project images</div>
              </div>
              <Link to="/admin/gallery" className="btn-sm primary">📤 Manage Gallery Images</Link>
              <Link to="/admin/projects" className="btn-sm ghost">🏗️ Project Images</Link>
            </div>
          )}

          {/* Category filter tabs */}
          {categories.length > 1 && (
            <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap', marginBottom:'1.5rem' }}>
              {categories.map(cat => (
                <button key={cat}
                  className={`filter-btn ${activeCategory===cat?'active':''}`}
                  onClick={() => setActiveCategory(cat)}>
                  {CATEGORY_LABELS[cat] || cat}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="page-loading" style={{ minHeight:300 }}><div className="spinner"/><p>Loading gallery...</p></div>
          ) : photos.length === 0 ? (
            <div style={{ textAlign:'center', padding:'5rem 2rem' }}>
              <div style={{ fontSize:'3rem', marginBottom:'1rem', opacity:0.3 }}>📷</div>
              <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'1.2rem', textTransform:'uppercase', color:'var(--smoke)' }}>
                No photos yet
              </div>
              {isAdmin && (
                <p style={{ color:'var(--smoke)', fontSize:'0.88rem', marginTop:'0.75rem' }}>
                  Upload photos via <Link to="/admin/gallery" style={{ color:'var(--vke-blue)' }}>Admin → Gallery</Link>
                </p>
              )}
            </div>
          ) : (
            <>
              <div className="gallery-grid">
                {displayed.map((img, i) => (
                  <GalleryCard key={img._id||i} img={img} index={i} onClick={setLightboxIdx} />
                ))}
              </div>
              {visibleCount < photos.length && (
                <div className="gallery-loadmore">
                  <button className="btn-outline" onClick={() => setVisibleCount(n => n+18)}>
                    Load More ({photos.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {lightboxIdx !== null && (
        <Lightbox
          photos={displayed}
          index={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
          onPrev={() => setLightboxIdx(i => (i+displayed.length-1)%displayed.length)}
          onNext={() => setLightboxIdx(i => (i+1)%displayed.length)} />
      )}

      <Footer />
    </div>
  );
}
