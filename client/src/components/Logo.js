import React from 'react';
import logoImg from '../assets/logo.png';

// Single Logo component used everywhere — Navbar, Admin, Portal, Auth pages
export default function Logo({ size = 44, showText = true, textSize = '1.15rem' }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:10, textDecoration:'none', userSelect:'none' }}>
      <img
        src={logoImg}
        alt="V K Engineering"
        style={{ width:size, height:size, objectFit:'contain', borderRadius:'50%', flexShrink:0 }}
      />
      {showText && (
        <div style={{ fontFamily:"'Barlow Condensed', sans-serif", lineHeight:1.1 }}>
          <div style={{ fontSize:textSize, fontWeight:800, color:'#ffffff', letterSpacing:'0.06em', textTransform:'uppercase' }}>
            V K <span style={{ color:'#29A9E1' }}>Engineering</span>
          </div>
          <div style={{ fontSize:'0.58rem', fontWeight:400, color:'#8fa3bb', letterSpacing:'0.18em', textTransform:'uppercase', marginTop:1 }}>
            Fire &amp; Safety Specialists
          </div>
        </div>
      )}
    </div>
  );
}
