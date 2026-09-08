// LazyImage — fetches base64 from /api/images/:id/data on demand
// Shows a skeleton placeholder until loaded
import React, { useState, useEffect, useRef } from 'react';
import { useInView } from 'react-intersection-observer';

export default function LazyImage({ imageId, src, alt = '', style = {}, className = '', onClick }) {
  const [loaded, setLoaded]   = useState(false);
  const [imgSrc, setImgSrc]   = useState(src || null); // src = direct URL (Google avatar etc)
  const [error, setError]     = useState(false);
  const fetchedRef            = useRef(false);
  const { ref, inView }       = useInView({ triggerOnce: true, rootMargin: '200px' });

  useEffect(() => {
    if (!inView || fetchedRef.current) return;
    if (imgSrc) return; // already have src (Google avatar etc)
    if (!imageId) return;

    fetchedRef.current = true;
    fetch(`/api/images/${imageId}/data`)
      .then(r => r.json())
      .then(d => {
        if (d.success && d.data?.data) setImgSrc(d.data.data);
        else setError(true);
      })
      .catch(() => setError(true));
  }, [inView, imageId, imgSrc]);

  return (
    <div ref={ref} style={{ position:'relative', width:'100%', height:'100%', ...style }}
      className={className} onClick={onClick}>
      {/* Skeleton */}
      {!loaded && !error && (
        <div style={{
          position:'absolute', inset:0,
          background:'linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%)',
          backgroundSize:'200% 100%',
          animation:'shimmer 1.5s infinite',
        }} />
      )}
      {/* Error state */}
      {error && (
        <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', background:'rgba(255,255,255,0.04)', color:'rgba(255,255,255,0.2)', fontSize:'2rem' }}>
          📷
        </div>
      )}
      {/* Actual image */}
      {imgSrc && !error && (
        <img
          src={imgSrc}
          alt={alt}
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
          style={{
            width:'100%', height:'100%', objectFit:'cover', display:'block',
            opacity: loaded ? 1 : 0,
            transition: 'opacity 0.3s ease',
          }}
        />
      )}
    </div>
  );
}
