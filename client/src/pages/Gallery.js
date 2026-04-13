import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useInView } from 'react-intersection-observer';
import Footer from '../components/Footer';
import './Gallery.css';

// ── Import all images from assets/gallery ──────────────────
function importAll(r) {
  return r.keys().map(r);
}

const PHOTOS = importAll(
  require.context('../assets/gallery', false, /\.(png|jpe?g|JPG|JPEG|webp)$/)
).map(img => img.default || img);

// ── Category labels (optional — edit to match your photos) ─
const CATEGORIES = ['All', 'Fire Hydrant', 'Sprinkler', 'Pump Room', 'Site Work'];

// ── Single animated card ────────────────────────────────────
function GalleryCard({ src, index, total, onClick }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });

  return (
    <div
      ref={ref}
      className={`gc ${inView ? 'gc--visible' : ''}`}
      style={{ transitionDelay: `${(index % 6) * 60}ms` }}
      onClick={() => onClick(index)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && onClick(index)}
      aria-label={`Open photo ${index + 1} of ${total}`}
    >
      <div className="gc__inner">
        <img src={src} alt={`VKE project ${index + 1}`} loading="lazy" />
        <div className="gc__overlay">
          <svg className="gc__zoom" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
            <line x1="11" y1="8" x2="11" y2="14" />
            <line x1="8" y1="11" x2="14" y2="11" />
          </svg>
        </div>
      </div>
      <div className="gc__num">{String(index + 1).padStart(2, '0')}</div>
    </div>
  );
}

// ── Custom Lightbox ─────────────────────────────────────────
function Lightbox({ photos, index, onClose, onPrev, onNext }) {
  const touchStartX = useRef(0);

  // keyboard navigation
  useEffect(() => {
    const handler = e => {
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [onNext, onPrev, onClose]);

  const handleTouchStart = e => { touchStartX.current = e.touches[0].clientX; };
  const handleTouchEnd = e => {
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 50) onNext();
    else if (diff < -50) onPrev();
  };

  return (
    <div
      className="lb"
      onClick={e => e.target === e.currentTarget && onClose()}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Close */}
      <button className="lb__close" onClick={onClose} aria-label="Close">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      {/* Counter */}
      <div className="lb__counter">{index + 1} / {photos.length}</div>

      {/* Prev */}
      <button className="lb__nav lb__nav--prev" onClick={onPrev} aria-label="Previous">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>

      {/* Image */}
      <div className="lb__img-wrap">
        <img
          key={index}
          src={photos[index]}
          alt={`Project ${index + 1}`}
          className="lb__img"
        />
      </div>

      {/* Next */}
      <button className="lb__nav lb__nav--next" onClick={onNext} aria-label="Next">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>

      {/* Thumbnails strip */}
      <div className="lb__thumbs">
        {photos.map((src, i) => (
          <button
            key={i}
            className={`lb__thumb ${i === index ? 'lb__thumb--active' : ''}`}
            onClick={() => onNext(i - index)}
            style={{ backgroundImage: `url(${src})` }}
            aria-label={`Go to photo ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

// ── Main Gallery Page ───────────────────────────────────────
export default function Gallery() {
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [visibleCount, setVisibleCount] = useState(12);

  // For now show all photos regardless of category
  // (add tag arrays to PHOTOS if you want real filtering)
  const displayed = PHOTOS.slice(0, visibleCount);

  const openLightbox = useCallback(i => setLightboxIndex(i), []);
  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const prevPhoto = useCallback(() =>
    setLightboxIndex(i => (i + PHOTOS.length - 1) % PHOTOS.length), []);
  const nextPhoto = useCallback(() =>
    setLightboxIndex(i => (i + 1) % PHOTOS.length), []);

  if (PHOTOS.length === 0) {
    return (
      <div style={{ paddingTop: 70 }}>
        <div className="page-hero">
          <div className="container page-hero-inner">
            <div className="section-eyebrow">Our Work</div>
            <h1>Photo <span>Gallery</span></h1>
          </div>
        </div>
        <div className="gallery-empty">
          <div className="gallery-empty__icon">📷</div>
          <div className="gallery-empty__title">No images yet</div>
          <div className="gallery-empty__sub">
            Add your project photos to <code>client/src/assets/gallery/</code>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: 70 }}>

      {/* Hero */}
      <div className="page-hero">
        <div className="grid-bg" />
        <div className="container page-hero-inner">
          <div className="section-eyebrow fade-up-d1">Our Work</div>
          <h1 className="fade-up-d2">Project <span>Gallery</span></h1>
          <p className="fade-up-d3">
            Real installations across Uttar Pradesh — fire hydrants, sprinklers, pump rooms &amp; more
          </p>
        </div>
      </div>

      {/* Stats bar */}
      <div className="gallery-statsbar">
        <div className="container gallery-statsbar__inner">
          <div className="gstat"><span className="gstat__n">{PHOTOS.length}</span><span className="gstat__l">Photos</span></div>
          <div className="gstat"><span className="gstat__n">48+</span><span className="gstat__l">Projects</span></div>
          <div className="gstat"><span className="gstat__n">UP</span><span className="gstat__l">State-wide</span></div>
          <div className="gstat"><span className="gstat__n">27+</span><span className="gstat__l">Years</span></div>
        </div>
      </div>

      {/* Category filter */}
      <section className="gallery-section">
        <div className="container">
          <div className="gallery-filters">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                className={`gf-btn ${activeCategory === cat ? 'gf-btn--active' : ''}`}
                onClick={() => { setActiveCategory(cat); setVisibleCount(12); }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Grid */}
          <div className="gallery-grid">
            {displayed.map((src, i) => (
              <GalleryCard
                key={src}
                src={src}
                index={i}
                total={PHOTOS.length}
                onClick={openLightbox}
              />
            ))}
          </div>

          {/* Load more */}
          {visibleCount < PHOTOS.length && (
            <div className="gallery-loadmore">
              <button
                className="btn-outline"
                onClick={() => setVisibleCount(n => n + 12)}
              >
                Load More Photos ({PHOTOS.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <Lightbox
          photos={PHOTOS}
          index={lightboxIndex}
          onClose={closeLightbox}
          onPrev={prevPhoto}
          onNext={nextPhoto}
        />
      )}

      <Footer />
    </div>
  );
}
