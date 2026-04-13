import React from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import Logo from '../components/Logo';
import './Home.css';

const SERVICES = [
  { icon: '🔔', title: 'Fire Alarm Systems', desc: 'Conventional & addressable systems for all building types' },
  { icon: '🚒', title: 'Fire Hydrant', desc: 'Wet & dry riser systems, hose reels and pump installations' },
  { icon: '💧', title: 'Sprinkler Systems', desc: 'Water & foam automatic sprinkler protection' },
  { icon: '🧯', title: 'Fire Extinguishers', desc: 'All types supplied, installed and maintained' },
  { icon: '🌬️', title: 'Fire Exhaust Systems', desc: 'Smoke management & fire exhaust ventilation systems' },
  { icon: '🚪', title: 'Fire Doors', desc: 'Certified fire-rated door supply and installation' },
  { icon: '⚗️', title: 'FM-200 Gas System', desc: 'Clean agent suppression for server rooms & data centres' },
  { icon: '⚙️', title: 'Fabrication', desc: 'Industrial pipe and structural fabrication work' },
];

const FEATURED = [
  { no: '20', name: 'Lucknow Metro Rail Corporation', loc: 'Lucknow', sys: 'Fire Hydrant & Sprinkler' },
  { no: '27', name: 'Kanpur Metro', loc: 'Kanpur', sys: 'Fire Hydrant & Sprinkler' },
  { no: '26', name: 'Varanasi Convention Centre', loc: 'Varanasi', sys: 'Fire Hydrant & Sprinkler' },
  { no: '36', name: 'Reliance Smart Bazar', loc: 'Gola, Lakhimpur', sys: 'Hydrant, Sprinkler & Alarm' },
  { no: '19', name: 'The Akshayapatra Foundation', loc: 'Lucknow', sys: 'Hydrant, Alarm & Sprinkler' },
  { no: '18', name: 'Vrindavan Chandrodaya Mandir', loc: 'Mathura', sys: 'Fire Hydrant System' },
];

export default function Home() {
  return (
    <div className="home">
      {/* HERO */}
      <section className="hero">
        <div className="grid-bg" />
        <div className="hero-glow" />
        <div className="hero-glow hero-glow-2" />
        <div className="container hero-content">
          <div className="hero-badge fade-up-d1">
            <span className="pulse-dot" />
            Est. 1997 · Uttar Pradesh's Trusted Fire Safety Partner
          </div>
          <h1 className="hero-title fade-up-d2">
            <span className="line-sub">Protecting Every</span>
            <span className="line-main">LIFE &amp;</span>
            <span className="line-main accent">PROPERTY</span>
          </h1>
          <p className="hero-sub fade-up-d3">
            Complete fire protection solutions — from design and supply to installation, testing and annual maintenance across Uttar Pradesh.
          </p>
          <div className="hero-actions fade-up-d4">
            <Link to="/contact" className="btn-primary">Get a Free Quote →</Link>
            <Link to="/services" className="btn-outline">Our Services</Link>
          </div>
          <div className="hero-stats fade-up-d4">
            {[['27+','Years Experience'],['48+','Projects Done'],['9','Service Types'],['35+','Field Staff']].map(([n,l]) => (
              <div key={l} className="stat">
                <div className="stat-num">{n}</div>
                <div className="stat-label">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="hero-logo-bg">
          <Logo size={320} showText={false} white={false} />
        </div>
      </section>

      {/* SERVICES STRIP */}
      <section className="services-strip">
        <div className="container">
          <div className="strip-header">
            <div className="section-eyebrow">What We Do</div>
            <h2 className="section-title">Complete Fire <span>Protection</span> Solutions</h2>
            <Link to="/services" className="btn-outline" style={{marginLeft:'auto',whiteSpace:'nowrap'}}>View All Services →</Link>
          </div>
          <div className="services-grid">
            {SERVICES.map((s, i) => (
              <div className="service-card" key={i} style={{ animationDelay: `${i * 0.07}s` }}>
                <div className="sc-icon">{s.icon}</div>
                <div className="sc-title">{s.title}</div>
                <div className="sc-desc">{s.desc}</div>
                <div className="sc-arrow">→</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT TEASER */}
      <section className="about-teaser">
        <div className="container about-grid">
          <div className="about-text">
            <div className="section-eyebrow">Our Story</div>
            <h2 className="section-title">27 Years of <span>Fire Safety</span> Expertise</h2>
            <p>Founded formally in 2017 but rooted in industry experience since 1997, V K Engineering has grown into one of Uttar Pradesh's most trusted fire protection companies. We began with Bajaj Hindusthan Limited and have since delivered fire safety systems for metro networks, hospitals, universities, hotels and retail centres.</p>
            <p style={{marginTop:'1rem'}}>Under the leadership of <strong style={{color:'var(--white)'}}>Vinod Kumar Shukla</strong>, our team of 35+ skilled professionals delivers every project with uncompromising quality and long-term commitment to our clients.</p>
            <Link to="/about" className="btn-primary" style={{marginTop:'2rem'}}>Learn More About Us →</Link>
          </div>
          <div className="timeline-col">
            {[
              ['1997', 'Began with Bajaj Hindusthan Limited, Gola'],
              ['2012', 'First firefighting project — Punjab National Bank, Lucknow'],
              ['2017', 'V K Engineering formally established'],
              ['2018', 'Lucknow Metro Rail Corporation (Underground + Elevated)'],
              ['2020', 'Varanasi Convention Centre & Kanpur Metro'],
              ['Now', '48+ projects completed · Growing rapidly']
            ].map(([year, text]) => (
              <div className="tl-item" key={year}>
                <div className="tl-year">{year}</div>
                <div className="tl-text">{text}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      <section className="featured-projects">
        <div className="container">
          <div className="strip-header">
            <div>
              <div className="section-eyebrow">Track Record</div>
              <h2 className="section-title">Featured <span>Projects</span></h2>
            </div>
            <Link to="/projects" className="btn-outline" style={{whiteSpace:'nowrap'}}>All 48+ Projects →</Link>
          </div>
          <div className="fp-grid">
            {FEATURED.map((p, i) => (
              <div className="fp-card" key={i}>
                <div className="fp-no">{p.no}</div>
                <div className="fp-name">{p.name}</div>
                <div className="fp-loc">📍 {p.loc}</div>
                <div className="fp-sys">{p.sys}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="home-cta">
        <div className="container">
          <div className="cta-inner">
            <div>
              <h2 style={{fontFamily:'Barlow Condensed',fontSize:'clamp(1.8rem,3.5vw,2.8rem)',fontWeight:700,textTransform:'uppercase',color:'var(--white)',marginBottom:'0.5rem'}}>
                Ready to Make Your Premises Safer?
              </h2>
              <p style={{color:'rgba(255,255,255,0.75)',fontStyle:'italic'}}>"Making the place around you Safer" — Vinod Kumar Shukla</p>
            </div>
            <div style={{display:'flex',gap:'1rem',flexWrap:'wrap'}}>
              <Link to="/contact" className="btn-primary">Send an Enquiry →</Link>
              <a href="tel:+918299138247" className="btn-outline">📞 Call Now</a>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
