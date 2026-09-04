import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useInView } from 'react-intersection-observer';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/Footer';
import './Gallery.css';

function GalleryCard({ img, index, total, onClick }) {
  const { ref, inView } = useInView({ triggerOnce:true, threshold:0.1 });
  return (
    <div ref={ref} className={`gc ${inView?'gc--visible':''}`}
      style={{ transitionDelay:`${(index%6)*60}ms` }}
      onClick={() => onClick(index)} role="button" tabIndex={0}
      onKeyDown={e=>e.key==='Enter'&&onClick(index)}>
      <div className="gc__inner">
        <img src={img.url} alt={img.caption||`Photo ${index+1}`} loading="lazy" />
        <div className="gc__overlay">
          <svg className="gc__zoom" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            <line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>
          </svg>
        </div>
        {img.projectName && <div className="gc__label">{img.projectName}</div>}
      </div>
      <div className="gc__num">{String(index+1).padStart(2,'0')}</div>
    </div>
  );
}

function Lightbox({ photos, index, onClose, onPrev, onNext }) {
  const touchX = useRef(0);
  useEffect(() => {
    const h = e => { if(e.key==='ArrowRight') onNext(); if(e.key==='ArrowLeft') onPrev(); if(e.key==='Escape') onClose(); };
    window.addEventListener('keydown',h);
    document.body.style.overflow='hidden';
    return () => { window.removeEventListener('keydown',h); document.body.style.overflow=''; };
  },[onNext,onPrev,onClose]);
  return (
    <div className="lb" onClick={e=>e.target===e.currentTarget&&onClose()}
      onTouchStart={e=>{ touchX.current=e.touches[0].clientX; }}
      onTouchEnd={e=>{ const d=touchX.current-e.changedTouches[0].clientX; if(d>50)onNext(); else if(d<-50)onPrev(); }}>
      <button className="lb__close" onClick={onClose} aria-label="Close">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
      <div className="lb__counter">{index+1} / {photos.length}</div>
      <button className="lb__nav lb__nav--prev" onClick={onPrev} aria-label="Previous">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <div className="lb__img-wrap">
        <img key={index} src={photos[index].url} alt={photos[index].caption||`Photo ${index+1}`} className="lb__img" />
        {photos[index].caption && <div className="lb__caption">{photos[index].caption}</div>}
        {photos[index].projectName && <div className="lb__project-tag">📍 {photos[index].projectName}</div>}
      </div>
      <button className="lb__nav lb__nav--next" onClick={onNext} aria-label="Next">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
      <div className="lb__thumbs">
        {photos.map((p,i) => (
          <button key={i} className={`lb__thumb ${i===index?'lb__thumb--active':''}`}
            style={{ backgroundImage:`url(${p.url})` }} onClick={()=>{ const diff=i-index; if(diff>0) for(let j=0;j<diff;j++) onNext(); else for(let j=0;j>diff;j--) onPrev(); }} />
        ))}
      </div>
    </div>
  );
}

export default function Gallery() {
  const { isAdmin, authFetch } = useAuth();
  const [photos, setPhotos]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [visibleCount, setVisibleCount] = useState(12);
  const [uploading, setUploading]   = useState(false);
  const [alert, setAlert]           = useState(null);
  const fileRef = useRef();

  const showAlert = (type, msg) => { setAlert({type,msg}); setTimeout(()=>setAlert(null),3500); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/projects/gallery/images');
      const d = await res.json();
      if (d.success) setPhotos(d.data);
    } catch(e) {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        setUploading(true);
        // Admin uploads go as standalone gallery images - we need a project
        // Show message to use project management instead
        showAlert('info', 'To add images to gallery, go to Admin → Projects → select a project → manage images and check "Show in Gallery"');
        setUploading(false);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const displayed = photos.slice(0, visibleCount);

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
          {/* Admin upload button - only shown to admins */}
          {isAdmin && (
            <div style={{ marginBottom:'1.5rem', display:'flex', alignItems:'center', gap:'1rem', flexWrap:'wrap' }}>
              <input ref={fileRef} type="file" accept="image/*" multiple style={{ display:'none' }} onChange={handleUpload} />
              <button className="btn-primary" onClick={() => fileRef.current.click()} disabled={uploading}
                style={{ clipPath:'none', borderRadius:4 }}>
                {uploading ? '⏳ Uploading...' : '📤 Add Images to Gallery'}
              </button>
              <span style={{ color:'var(--smoke)', fontSize:'0.82rem', fontStyle:'italic' }}>
                Images are managed through <a href="/admin/projects" style={{ color:'var(--vke-blue)' }}>Admin → Projects</a>
              </span>
            </div>
          )}

          {alert && <div className={`alert ${alert.type}`} style={{ marginBottom:'1rem' }}>{alert.msg}</div>}

          {loading ? (
            <div className="page-loading" style={{minHeight:300}}><div className="spinner"/><p>Loading gallery...</p></div>
          ) : photos.length === 0 ? (
            <div style={{ textAlign:'center', padding:'5rem 2rem' }}>
              <div style={{ fontSize:'3rem', marginBottom:'1rem', opacity:0.3 }}>📷</div>
              <div style={{ fontFamily:'Barlow Condensed, sans-serif', fontSize:'1.2rem', textTransform:'uppercase', color:'var(--smoke)' }}>
                No photos yet
              </div>
              {isAdmin && (
                <p style={{ color:'var(--smoke)', fontSize:'0.88rem', marginTop:'0.5rem' }}>
                  Add photos via <a href="/admin/projects" style={{ color:'var(--vke-blue)' }}>Admin → Projects → Images</a>
                </p>
              )}
            </div>
          ) : (
            <>
              <div className="gallery-grid">
                {displayed.map((img, i) => (
                  <GalleryCard key={img._id || i} img={img} index={i} total={displayed.length} onClick={setLightboxIdx} />
                ))}
              </div>
              {visibleCount < photos.length && (
                <div className="gallery-loadmore">
                  <button className="btn-outline" onClick={() => setVisibleCount(n => n+12)}>
                    Load More ({photos.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {lightboxIdx !== null && (
        <Lightbox photos={displayed} index={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
          onPrev={() => setLightboxIdx(i => (i+displayed.length-1)%displayed.length)}
          onNext={() => setLightboxIdx(i => (i+1)%displayed.length)} />
      )}

      <Footer />
    </div>
  );
}
