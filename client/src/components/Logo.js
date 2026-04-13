import React from 'react';

// Recreates the VKE logo: blue circle with V inside + "V K ENGINEERING" text
export default function Logo({ size = 44, textSize = '1.3rem', showText = true, white = false }) {
  const color = white ? '#ffffff' : '#29A9E1';
  const textColor = white ? '#ffffff' : '#ffffff';

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
      {/* SVG Logo Mark */}
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Outer circle arc (open at top) */}
        <path
          d="M50 8 A44 44 0 1 1 49.9 8"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
          strokeDasharray="220 30"
          strokeDashoffset="0"
        />
        {/* Top arc gap indicator */}
        <path
          d="M30 14 A 26 26 0 0 1 70 14"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        />
        {/* V shape */}
        <path
          d="M22 28 L50 72 L78 28"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>

      {showText && (
        <div style={{ fontFamily: "'Barlow Condensed', sans-serif", lineHeight: 1 }}>
          <div style={{
            fontSize: textSize,
            fontWeight: 800,
            color: textColor,
            letterSpacing: '0.06em',
            textTransform: 'uppercase'
          }}>
            V K <span style={{ color }}>ENGINEERING</span>
          </div>
          <div style={{
            fontSize: '0.58rem',
            fontWeight: 400,
            color: white ? 'rgba(255,255,255,0.6)' : '#8fa3bb',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            marginTop: 2
          }}>
            Fire &amp; Safety Specialists
          </div>
        </div>
      )}
    </div>
  );
}
