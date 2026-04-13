import React from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import './About.css';

const TEAM = [
  { role: 'Supervisors', count: 4, icon: '👷' },
  { role: 'Fitters', count: 4, icon: '🔧' },
  { role: 'Welders', count: 6, icon: '⚡' },
  { role: 'Helpers', count: 15, icon: '🦺' },
  { role: 'Khalasi', count: 6, icon: '🏗️' },
];

const DETAILS = [
  ['Company Name', 'V K Engineering'],
  ['Established', '2017 (Industry since 1997)'],
  ['Proprietor', 'Vinod Kumar Shukla'],
  ['Location', 'Gola Gokarannath, Kheri, UP'],
  ['GST No.', '09CDLPS0999C1Z0'],
  ['PAN No.', 'CDLPS0999C'],
  ['PF No.', 'UPLKO1694564000'],
  ['ESIC No.', '30000662580001019'],
];

const VALUES = [
  { icon: '🎯', title: 'Quality First', desc: 'Uncompromising standards on every installation, every time.' },
  { icon: '🤝', title: 'Long-term Relationships', desc: 'We build partnerships, not just systems. Our clients return because they trust us.' },
  { icon: '⏱️', title: 'Timely Delivery', desc: 'On-time project completion is central to how we work.' },
  { icon: '🛡️', title: 'Full Compliance', desc: 'All installations meet Indian fire safety standards and legal requirements.' },
];

export default function About() {
  return (
    <div className="about-page">
      <div style={{ paddingTop: 70 }}>
        <div className="page-hero">
          <div className="grid-bg" />
          <div className="container page-hero-inner">
            <div className="section-eyebrow fade-up-d1">Our Story</div>
            <h1 className="fade-up-d2">About <span>V K Engineering</span></h1>
            <p className="fade-up-d3">From a single project in 1997 to Uttar Pradesh's most trusted fire protection partner</p>
          </div>
        </div>

        {/* ABOUT MAIN */}
        <section className="about-main">
          <div className="container about-main-grid">
            <div className="about-story">
              <div className="section-eyebrow">Our History</div>
              <h2 className="section-title">Building Trust Through <span>Safety</span></h2>
              <p>V K Engineering has been providing fire protection services since 1997. Our journey began with Bajaj Hindusthan Limited, Gola — where we earned our first reputation for quality fabrication, erection and pipe-line installation work across multiple sugar mill sites in Kheri and Hardoi districts.</p>
              <p>In 2012, we secured our first dedicated firefighting project at Punjab National Bank, Lucknow — a milestone that set the direction for our company. In 2017, we formally established V K Engineering and have never looked back.</p>
              <p>Today we are one of the fastest-growing Fire Protection, Engineering, Supply and Service Companies in Uttar Pradesh — delivering total fire safety solutions across all major sectors: metro rail, hospitals, universities, hotels, resorts, malls, and industrial units.</p>

              {/* Proprietor Card */}
              <div className="proprietor-card">
                <div className="prop-avatar">VKS</div>
                <div className="prop-content">
                  <div className="prop-name">Vinod Kumar Shukla</div>
                  <div className="prop-title">Proprietor, V K Engineering</div>
                  <blockquote className="prop-quote">
                    "Safety today has a higher relevance anywhere we live or work. We strive and work hard for a safer environment for all our clients and customers. The commitment and sincerity of our team is an integral factor of our success and reflects in every project we undertake."
                  </blockquote>
                </div>
              </div>
            </div>

            <div className="about-details-col">
              {/* Values */}
              <div className="section-eyebrow">Our Values</div>
              <h2 className="section-title" style={{ marginBottom: '1.5rem' }}>Why Choose <span>Us</span></h2>
              <div className="values-grid">
                {VALUES.map((v, i) => (
                  <div className="value-card" key={i}>
                    <div className="vc-icon">{v.icon}</div>
                    <div className="vc-title">{v.title}</div>
                    <div className="vc-text">{v.desc}</div>
                  </div>
                ))}
              </div>

              {/* Company Details */}
              <div style={{ marginTop: '3rem' }}>
                <div className="section-eyebrow">Company Details</div>
                <div className="details-table">
                  {DETAILS.map(([label, value]) => (
                    <div className="detail-row" key={label}>
                      <div className="detail-label">{label}</div>
                      <div className="detail-value">{value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* TEAM SECTION */}
        <section className="team-section">
          <div className="container">
            <div className="section-eyebrow" style={{ justifyContent: 'center' }}>Our People</div>
            <h2 className="section-title" style={{ textAlign: 'center', marginBottom: '3rem' }}>
              Our <span>Field Team</span>
            </h2>
            <div className="team-grid">
              {TEAM.map((t, i) => (
                <div className="team-card" key={i}>
                  <div className="tc-icon">{t.icon}</div>
                  <div className="tc-count">{t.count}</div>
                  <div className="tc-role">{t.role}</div>
                </div>
              ))}
              <div className="team-card team-total">
                <div className="tc-icon">👥</div>
                <div className="tc-count">35+</div>
                <div className="tc-role">Total Professionals</div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="about-cta">
          <div className="container">
            <div className="cta-inner-about">
              <div>
                <h2>Ready to work with us?</h2>
                <p>Let's discuss your fire protection requirements — no obligation.</p>
              </div>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <Link to="/contact" className="btn-primary">Send an Enquiry →</Link>
                <Link to="/projects" className="btn-outline">View Projects</Link>
              </div>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </div>
  );
}
