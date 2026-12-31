import React, { useState } from 'react';
import Footer from '../components/Footer';
import ProfileActions from '../components/ProfileActions';

// Public company profile page — anyone can preview, download or email the PDF.
// What appears inside is controlled by the admin (Admin → Profile Settings).
export default function CompanyProfilePublic() {
  const [profile, setProfile] = useState(null);
  const S = profile?.sections || {};

  const cards = profile ? [
    S.about         && ['📋', 'About Us', `Company history since ${profile.info.established}, tagline, our story`],
    S.services      && profile.services.length && ['🛡️', 'Services', `${profile.services.length} fire safety service types with full descriptions`],
    S.projects      && profile.projects.length && ['🏗️', 'Projects', `${profile.projectTotal}+ completed and ongoing project references`],
    S.staff         && profile.staff.length && ['👥', 'Staff Details', 'Team composition, designations, total headcount'],
    S.turnover      && profile.turnover.length && ['💰', 'Annual Turnover', 'Year-wise turnover'],
    S.tools         && profile.tools.length && ['🧰', 'Tools & Tackles', `${profile.tools.length} equipment items available with us`],
    S.registrations && profile.registrations && ['📄', 'Legal Numbers', 'GST, PAN, PF, ESIC registration details'],
    S.contact       && ['📞', 'Contact Info', 'Address, phone numbers, email'],
  ].filter(Boolean) : [];

  return (
    <div style={{ paddingTop: 70 }}>
      <div className="page-hero">
        <div className="grid-bg" />
        <div className="container page-hero-inner">
          <div className="section-eyebrow fade-up-d1">Download</div>
          <h1 className="fade-up-d2">Company <span>Profile</span></h1>
          <p className="fade-up-d3">Full company profile with services, projects, staff details and legal information</p>
          <ProfileActions onLoaded={setProfile} />
        </div>
      </div>

      <section style={{ padding: '3rem 0' }}>
        <div className="container">
          <h2 className="section-title" style={{ marginBottom: '2rem' }}>What's <span>Inside</span></h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '1rem' }}>
            {cards.map(([icon, title, desc]) => (
              <div key={title} className="card" style={{ padding: '1.2rem' }}>
                <div style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>{icon}</div>
                <div style={{ fontFamily: 'Barlow Condensed,sans-serif', fontWeight: 700, color: 'var(--white)', textTransform: 'uppercase', fontSize: '0.9rem', marginBottom: '0.4rem' }}>{title}</div>
                <div style={{ color: 'var(--smoke)', fontSize: '0.82rem', lineHeight: 1.5 }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
