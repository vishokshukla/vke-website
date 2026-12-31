import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ProfileActions from '../../components/ProfileActions';

// Admin view of the Company Profile PDF: preview / download / email.
// The content shown is controlled in Profile Settings.
export default function CompanyProfile() {
  const { authFetch } = useAuth();
  const [p, setP] = useState(null);

  const tiles = p ? [
    ['🏢 Company',   p.company.COMPANY_NAME],
    ['📞 Phone',     p.company.COMPANY_PHONE1 || '—'],
    ['🛡️ Services',  `${p.serviceTotal} types`],
    ['🏗️ Projects',  `${p.projectTotal} total`],
    ['👥 Staff',     `${p.staffTotal} professionals`],
    ['💰 Turnover',  p.sections.turnover ? `${p.turnover.length} year(s)` : 'Hidden'],
    ['🧰 Tools',     p.sections.tools ? `${p.tools.length} items` : 'Hidden'],
  ] : [];

  const sectionLabels = {
    about: 'About Us', stats: 'Statistics bar', registrations: 'GST / PAN / PF / ESIC', services: 'Services',
    projects: 'Projects', staff: 'Staff', turnover: 'Turnover', tools: 'Tools & Tackles', contact: 'Contact',
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div className="section-eyebrow">Share</div>
          <h1 style={{ fontFamily: 'Barlow Condensed,sans-serif', fontSize: '2rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--white)', margin: 0 }}>
            Company Profile PDF
          </h1>
        </div>
        <Link to="/admin/profile-settings" className="btn-sm ghost">🎛️ Choose what to show</Link>
      </div>

      <div className="alert info" style={{ marginBottom: '1.5rem' }}>
        💡 The PDF uses <strong>live data</strong> from the database and only the sections switched on in <strong>Profile Settings</strong>. The same document is used for the public Company Profile page.
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-body">
          <ProfileActions authFetch={authFetch} onLoaded={setP} variant="admin" />
        </div>
      </div>

      {p && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            {tiles.map(([l, v]) => (
              <div key={l} className="stat-card">
                <div style={{ fontSize: '0.72rem', fontFamily: 'Barlow Condensed,sans-serif', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--smoke)', marginBottom: 6 }}>{l}</div>
                <div style={{ fontFamily: 'Barlow Condensed,sans-serif', fontWeight: 700, fontSize: '1rem', color: 'var(--white)' }}>{v}</div>
              </div>
            ))}
          </div>

          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card-header"><span className="card-title">📋 What's in the PDF right now</span></div>
            <div className="card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '0.4rem' }}>
              {Object.entries(sectionLabels).map(([k, label]) => (
                <div key={k} style={{ fontSize: '0.85rem', color: p.sections[k] ? 'var(--ash)' : 'var(--smoke)', display: 'flex', gap: '0.5rem' }}>
                  <span>{p.sections[k] ? '✅' : '🚫'}</span><span>{label}</span>
                </div>
              ))}
              <div style={{ fontSize: '0.85rem', color: 'var(--ash)', display: 'flex', gap: '0.5rem' }}>
                <span>{p.sections.emailShare ? '✅' : '🚫'}</span><span>Public “Email PDF” button</span>
              </div>
            </div>
          </div>
        </>
      )}

      <div className="card">
        <div className="card-header"><span className="card-title">✏️ Update Profile Data</span></div>
        <div className="card-body" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {[
            ['/admin/profile-settings', '🎛️ Profile Settings & Turnover'],
            ['/admin/tools',            '🧰 Tools & Tackles'],
            ['/admin/services',         '🛡️ Services'],
            ['/admin/projects',         '🏗️ Projects'],
            ['/admin/staff',            '👥 Staff'],
          ].map(([to, label]) => <Link key={to} to={to} className="btn-sm ghost">{label}</Link>)}
        </div>
      </div>
    </div>
  );
}
