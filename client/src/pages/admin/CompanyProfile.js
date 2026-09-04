import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';

// ── Helpers ───────────────────────────────────────────────
const toDataURL = (url) => new Promise((resolve) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    c.getContext('2d').drawImage(img, 0, 0);
    resolve(c.toDataURL('image/png'));
  };
  img.onerror = () => resolve(null);
  img.src = url;
});

// ── PDF print styles injected into a hidden iframe ────────
function buildPdfHtml({ settings, staff, services, projects, stats, logoData }) {
  const companyName   = settings.COMPANY_NAME   || 'V K Engineering';
  const companyPhone1 = settings.COMPANY_PHONE1 || '8299138247';
  const companyPhone2 = settings.COMPANY_PHONE2 || '9839452401';
  const companyEmail  = settings.COMPANY_EMAIL  || 'shuklavinod751@gmail.com';
  const companyAddr   = settings.COMPANY_ADDRESS || 'Moh. Nichi Bhood, Ward No.8, Near PWD, Gola Gokarannath, Kheri, UP – 262802';
  const totalStaff    = staff.reduce((s, x) => s + (x.quantity || 0), 0);

  const serviceRows = services.map(s => `
    <div class="svc-block">
      <div class="svc-icon">${s.icon}</div>
      <div class="svc-content">
        <div class="svc-title">${s.title}</div>
        <div class="svc-summary">${s.summary}</div>
        ${s.body ? `<div class="svc-body">${s.body}</div>` : ''}
      </div>
    </div>`).join('');

  const projectRows = projects.slice(0,12).map(p => `
    <tr>
      <td>${String(p.no).padStart(2,'0')}</td>
      <td><strong>${p.name}</strong></td>
      <td>${p.location}</td>
      <td>${p.system}</td>
      <td class="status-${p.status}">${p.status}</td>
    </tr>`).join('');

  const staffRows = staff.map(s => `
    <tr>
      <td>${s.icon} ${s.role}</td>
      <td style="text-align:center;font-weight:bold;font-size:1.1rem">${s.quantity}</td>
    </tr>`).join('');

  const logoImg = logoData ? `<img src="${logoData}" class="logo-img" alt="logo" />` : `<div class="logo-placeholder">VKE</div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<title>${companyName} — Company Profile</title>
<style>
  * { box-sizing: border-box; margin:0; padding:0; }
  @page { size: A4; margin: 15mm 12mm; }
  body { font-family: 'Arial', sans-serif; color: #1a1a2e; background: #fff; font-size: 10pt; line-height: 1.4; }
  
  /* Cover */
  .cover { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; background: linear-gradient(135deg, #0f1623 0%, #1a2235 60%, #0d1520 100%); color: #fff; page-break-after: always; }
  .cover-badge { border: 1px solid rgba(41,169,225,0.5); color: #29A9E1; padding: 4px 16px; font-size: 8pt; letter-spacing: 4px; text-transform: uppercase; margin-bottom: 24px; display: inline-block; }
  .logo-img { width: 140px; height: 140px; object-fit: contain; border-radius: 50%; border: 3px solid #29A9E1; margin-bottom: 24px; }
  .logo-placeholder { width: 140px; height: 140px; border-radius: 50%; background: rgba(41,169,225,0.2); border: 3px solid #29A9E1; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; font-weight: 900; color: #29A9E1; margin: 0 auto 24px; }
  .cover h1 { font-size: 2.8rem; font-weight: 900; letter-spacing: 4px; text-transform: uppercase; color: #fff; margin-bottom: 8px; }
  .cover h1 span { color: #29A9E1; }
  .cover-tagline { font-size: 10pt; color: rgba(255,255,255,0.6); letter-spacing: 2px; text-transform: uppercase; margin-bottom: 32px; }
  .cover-divider { width: 60px; height: 3px; background: #29A9E1; margin: 24px auto; }
  .cover-label { color: #29A9E1; font-size: 0.9rem; font-weight: bold; letter-spacing: 3px; text-transform: uppercase; }
  .cover-contact { margin-top: 40px; padding: 20px 40px; border: 1px solid rgba(41,169,225,0.3); border-radius: 4px; }
  .cover-contact p { color: rgba(255,255,255,0.7); font-size: 9pt; margin: 4px 0; }
  .cover-contact strong { color: #fff; }
  .cover-year { position: absolute; bottom: 20mm; left: 50%; transform: translateX(-50%); color: rgba(255,255,255,0.3); font-size: 8pt; letter-spacing: 2px; }

  /* Sections */
  .section { margin-bottom: 28px; page-break-inside: avoid; }
  .section-header { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; padding-bottom: 8px; border-bottom: 2px solid #29A9E1; }
  .section-icon { font-size: 1.2rem; }
  .section-title { font-size: 13pt; font-weight: 900; text-transform: uppercase; letter-spacing: 2px; color: #0f1623; }
  .section-sub { font-size: 8pt; color: #29A9E1; letter-spacing: 1px; text-transform: uppercase; margin-left: auto; }

  /* About */
  .about-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 16px; }
  .about-box { background: #f8fafc; border: 1px solid #e5e7eb; border-radius: 4px; padding: 14px; }
  .about-box-label { font-size: 7pt; color: #6b7280; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 4px; }
  .about-box-value { font-size: 10pt; font-weight: 700; color: #0f1623; }
  .about-para { font-size: 9.5pt; color: #374151; line-height: 1.65; margin-bottom: 10px; }
  .tagline { font-size: 13pt; font-weight: 700; font-style: italic; color: #29A9E1; text-align: center; padding: 14px; border: 1px solid rgba(41,169,225,0.3); background: rgba(41,169,225,0.04); border-radius: 4px; margin: 16px 0; }

  /* Services */
  .svc-block { display: flex; gap: 12px; margin-bottom: 14px; padding: 12px; background: #f8fafc; border-left: 3px solid #29A9E1; border-radius: 0 4px 4px 0; page-break-inside: avoid; }
  .svc-icon  { font-size: 1.4rem; flex-shrink: 0; margin-top: 2px; }
  .svc-title { font-size: 10pt; font-weight: 800; color: #0f1623; margin-bottom: 3px; text-transform: uppercase; letter-spacing: 0.5px; }
  .svc-summary { font-size: 9pt; color: #29A9E1; font-style: italic; margin-bottom: 4px; }
  .svc-body { font-size: 8.5pt; color: #4b5563; line-height: 1.5; }

  /* Projects table */
  .proj-table { width: 100%; border-collapse: collapse; font-size: 8.5pt; }
  .proj-table th { background: #0f1623; color: #fff; padding: 7px 10px; text-align: left; font-size: 7.5pt; letter-spacing: 1px; text-transform: uppercase; }
  .proj-table td { padding: 7px 10px; border-bottom: 1px solid #f1f5f9; vertical-align: top; }
  .proj-table tr:nth-child(even) td { background: #f8fafc; }
  .status-completed { color: #166534; font-weight: bold; }
  .status-ongoing   { color: #92400e; font-weight: bold; }
  .status-upcoming  { color: #1e40af; font-weight: bold; }

  /* Staff table */
  .staff-table { width: 100%; border-collapse: collapse; font-size: 9pt; }
  .staff-table th { background: #1a2235; color: #fff; padding: 8px 14px; text-align: left; font-size: 8pt; letter-spacing: 1px; text-transform: uppercase; }
  .staff-table td { padding: 9px 14px; border-bottom: 1px solid #f1f5f9; }
  .staff-table tr:nth-child(even) td { background: #f8fafc; }
  .staff-total { background: #0f1623 !important; color: #fff !important; font-weight: bold; }
  .staff-total td { background: #0f1623 !important; color: #fff !important; }

  /* Stats bar */
  .stats-bar { display: grid; grid-template-columns: repeat(4,1fr); gap: 12px; margin-bottom: 20px; }
  .stat-box { background: #0f1623; color: #fff; padding: 14px; border-radius: 4px; text-align: center; }
  .stat-box .num { font-size: 1.8rem; font-weight: 900; color: #29A9E1; line-height: 1; }
  .stat-box .lbl { font-size: 7pt; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 1px; margin-top: 4px; }

  /* Footer strip */
  .pdf-footer { margin-top: 32px; padding: 14px; background: #0f1623; border-radius: 4px; display: flex; justify-content: space-between; align-items: center; color: rgba(255,255,255,0.6); font-size: 8pt; }
  .pdf-footer strong { color: #29A9E1; }
  
  /* Legal box */
  .legal-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .legal-row { background: #f8fafc; border: 1px solid #e5e7eb; border-radius: 3px; padding: 8px 12px; }
  .legal-key { font-size: 7pt; color: #6b7280; letter-spacing: 2px; text-transform: uppercase; }
  .legal-val { font-size: 9pt; font-weight: 700; color: #0f1623; font-family: monospace; }
</style>
</head>
<body>

<!-- COVER PAGE -->
<div class="cover" style="position:relative">
  <div class="cover-badge">Specialist in Fire Fighting, Fire Alarm &amp; Fabrication Work</div>
  ${logoImg}
  <h1>${companyName.split(' ').slice(0,-1).join(' ')} <span>${companyName.split(' ').slice(-1)[0]}</span></h1>
  <div class="cover-tagline">Fire &amp; Safety Specialists · Since 2012</div>
  <div class="cover-divider"></div>
  <div class="cover-label">Company Profile</div>
  <div class="cover-contact">
    <p>📍 <strong>${companyAddr}</strong></p>
    <p>📞 <strong>+91 ${companyPhone1}</strong> &nbsp;|&nbsp; +91 ${companyPhone2}</p>
    <p>✉️ <strong>${companyEmail}</strong></p>
  </div>
  <div class="cover-year">${new Date().getFullYear()}</div>
</div>

<!-- ABOUT US -->
<div class="section">
  <div class="section-header">
    <div class="section-icon">🏢</div>
    <div class="section-title">About Us</div>
    <div class="section-sub">Est. 1997</div>
  </div>
  <div class="stats-bar">
    <div class="stat-box"><div class="num">27+</div><div class="lbl">Years Experience</div></div>
    <div class="stat-box"><div class="num">${stats.total || '48'}+</div><div class="lbl">Projects Completed</div></div>
    <div class="stat-box"><div class="num">${totalStaff}+</div><div class="lbl">Field Professionals</div></div>
    <div class="stat-box"><div class="num">UP</div><div class="lbl">Pan Uttar Pradesh</div></div>
  </div>
  <p class="about-para">We have been providing services in the industry since 1997. We started our journey with Bajaj Hindusthan Limited, Gola. In the year 2012, we got our first ever firefighting project at Punjab National Bank, Lucknow. It was in 2017 that we formally established <strong>${companyName}</strong>. Since then we have never looked back.</p>
  <p class="about-para"><strong>${companyName}</strong> is one of the fastest growing Fire Protection, Engineering, Supply and Service Companies offering a total solution for clients' system and equipment needs. We have a client base which is covered in all major sectors. ${companyName} mainly operates across Uttar Pradesh in the firefighting area.</p>
  <div class="tagline">"Making the place around you Safer"</div>
  <div class="about-grid">
    <div class="about-box"><div class="about-box-label">GST Number</div><div class="about-box-value">${settings.GST || '09CDLPS0999C1Z0'}</div></div>
    <div class="about-box"><div class="about-box-label">PAN Number</div><div class="about-box-value">${settings.PAN || 'CDLPS0999C'}</div></div>
    <div class="about-box"><div class="about-box-label">PF Number</div><div class="about-box-value">${settings.PF || 'UPLKO1694564000'}</div></div>
    <div class="about-box"><div class="about-box-label">ESIC Number</div><div class="about-box-value">${settings.ESIC || '30000662580001019'}</div></div>
  </div>
</div>

<!-- SERVICES -->
<div class="section">
  <div class="section-header">
    <div class="section-icon">🛡️</div>
    <div class="section-title">Products &amp; Services</div>
    <div class="section-sub">${services.length} Service Types</div>
  </div>
  ${serviceRows}
</div>

<!-- PROJECTS -->
<div class="section">
  <div class="section-header">
    <div class="section-icon">🏗️</div>
    <div class="section-title">Major Projects</div>
    <div class="section-sub">${stats.total || projects.length}+ Total</div>
  </div>
  <table class="proj-table">
    <thead><tr><th>#</th><th>Project Name</th><th>Location</th><th>System Installed</th><th>Status</th></tr></thead>
    <tbody>${projectRows}</tbody>
  </table>
  ${projects.length > 12 ? `<p style="text-align:center;color:#6b7280;font-size:8pt;margin-top:8px">... and ${projects.length - 12} more projects. Full list available on request.</p>` : ''}
</div>

<!-- STAFF DETAILS -->
<div class="section">
  <div class="section-header">
    <div class="section-icon">👥</div>
    <div class="section-title">Staff Details</div>
    <div class="section-sub">${totalStaff} Total</div>
  </div>
  <table class="staff-table">
    <thead><tr><th>Designation</th><th>Quantity</th></tr></thead>
    <tbody>
      ${staffRows}
      <tr class="staff-total"><td><strong>Total Staff</strong></td><td style="text-align:center"><strong>${totalStaff}</strong></td></tr>
    </tbody>
  </table>
</div>

<!-- CONTACT -->
<div class="section">
  <div class="section-header">
    <div class="section-icon">📞</div>
    <div class="section-title">Contact Us</div>
  </div>
  <div class="about-grid">
    <div class="about-box"><div class="about-box-label">Address</div><div class="about-box-value" style="font-size:9pt;font-weight:400">${companyAddr}</div></div>
    <div class="about-box">
      <div class="about-box-label">Phone</div><div class="about-box-value">+91 ${companyPhone1}</div>
      <div class="about-box-label" style="margin-top:8px">Phone 2</div><div class="about-box-value">+91 ${companyPhone2}</div>
      <div class="about-box-label" style="margin-top:8px">Email</div><div class="about-box-value" style="font-size:9pt">${companyEmail}</div>
    </div>
  </div>
</div>

<div class="pdf-footer">
  <div><strong>${companyName}</strong> · Company Profile · ${new Date().toLocaleDateString('en-IN')}</div>
  <div>GST: <strong>${settings.GST || '09CDLPS0999C1Z0'}</strong> · Confidential</div>
</div>

</body></html>`;
}

// ── Main component ─────────────────────────────────────────
export default function CompanyProfile() {
  const { authFetch } = useAuth();
  const [data, setData]         = useState(null);
  const [loading, setLoading]   = useState(true);
  const [generating, setGenerating] = useState(false);
  const [alert, setAlert]       = useState(null);
  const iframeRef = useRef();

  const showAlert = (type, msg) => { setAlert({ type, msg }); setTimeout(() => setAlert(null), 5000); };

  const loadAll = useCallback(async () => {
    setLoading(true);
    const [settingsRes, staffRes, servicesRes, projectsRes, statsRes] = await Promise.all([
      authFetch('/api/admin/settings'),
      authFetch('/api/admin/staff'),
      authFetch('/api/services'),
      authFetch('/api/admin/projects'),
      authFetch('/api/enquiries/stats'),
    ]);
    const settingsMap = {};
    if (settingsRes.ok) {
      settingsRes.data.data.forEach(s => { settingsMap[s.key] = s.value === '••••••••' ? '' : s.value; });
    }
    setData({
      settings: settingsMap,
      staff:    staffRes.ok ? staffRes.data.data : [],
      services: servicesRes.ok ? servicesRes.data.data : [],
      projects: projectsRes.ok ? projectsRes.data.data : [],
      stats:    statsRes.ok ? statsRes.data.data : {},
    });
    setLoading(false);
  }, [authFetch]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const generatePDF = async () => {
    if (!data) return;
    setGenerating(true);
    showAlert('info', 'Generating PDF... please wait.');

    try {
      // Load logo
      let logoData = null;
      try {
        const logoModule = await import('../../assets/logo.png');
        logoData = await toDataURL(logoModule.default);
      } catch(e) { console.log('Logo load failed:', e.message); }

      const html = buildPdfHtml({ ...data, logoData });

      // Write into hidden iframe and print
      const iframe = iframeRef.current;
      const doc = iframe.contentDocument || iframe.contentWindow.document;
      doc.open(); doc.write(html); doc.close();

      // Wait for images to load
      await new Promise(resolve => setTimeout(resolve, 1200));

      iframe.contentWindow.focus();
      iframe.contentWindow.print();

      showAlert('success', 'PDF ready! Use "Save as PDF" in the print dialog to download.');
    } catch(err) {
      console.error('PDF generation error:', err);
      showAlert('error', 'Failed to generate PDF. Please try again.');
    }
    setGenerating(false);
  };

  if (loading) return <div className="page-loading" style={{minHeight:300}}><div className="spinner"/><p>Loading company data...</p></div>;

  const { settings, staff, services, projects, stats } = data;
  const totalStaff = staff.reduce((s, x) => s + (x.quantity || 0), 0);
  const featured   = projects.filter(p => p.isFeatured);

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem', flexWrap:'wrap', gap:'1rem' }}>
        <div>
          <div className="section-eyebrow">Download</div>
          <h1 style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'2rem', fontWeight:700, textTransform:'uppercase', color:'var(--white)', margin:0 }}>
            Company Profile PDF
          </h1>
        </div>
        <button className="btn-primary" onClick={generatePDF} disabled={generating}
          style={{ clipPath:'none', borderRadius:4, fontSize:'1rem', padding:'0.85rem 2rem' }}>
          {generating ? '⏳ Generating...' : '📄 Download PDF'}
        </button>
      </div>

      {alert && <div className={`alert ${alert.type}`}>{alert.msg}</div>}

      <div className="alert info" style={{ marginBottom:'1.5rem' }}>
        💡 The PDF uses <strong>live data</strong> from the database — company info, services, projects and staff are all pulled in real time. Update any section and regenerate to get the latest profile.
      </div>

      {/* Preview cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:'1rem', marginBottom:'2rem' }}>
        {[
          ['🏢 Company',  settings.COMPANY_NAME || 'V K Engineering', 'name'],
          ['📞 Phone',    settings.COMPANY_PHONE1 || '—', 'phone'],
          ['🛡️ Services',  `${services.length} types`, 'green'],
          ['🏗️ Projects',  `${projects.length} total`, 'default'],
          ['👥 Staff',    `${totalStaff} professionals`, 'default'],
          ['⭐ Featured', `${featured.length} on home page`, 'default'],
        ].map(([l, v, t]) => (
          <div key={l} className={`stat-card ${t === 'green' ? 'success' : ''}`}>
            <div style={{ fontSize:'0.72rem', fontFamily:'Barlow Condensed,sans-serif', letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--smoke)', marginBottom:6 }}>{l}</div>
            <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontWeight:700, fontSize:'1rem', color:'var(--white)' }}>{v}</div>
          </div>
        ))}
      </div>

      {/* PDF Contents checklist */}
      <div className="card" style={{ marginBottom:'1.5rem' }}>
        <div className="card-header"><span className="card-title">📋 What's Included in the PDF</span></div>
        <div className="card-body">
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.5rem' }}>
            {[
              ['✅', 'Cover page with company logo & contact'],
              ['✅', 'About Us with tagline'],
              ['✅', `${services.length} Services with descriptions`],
              ['✅', `Top ${Math.min(12, projects.length)} projects table`],
              ['✅', 'Staff details & total headcount'],
              ['✅', 'GST, PAN, PF, ESIC numbers'],
              ['✅', 'Full contact information'],
              ['✅', 'Company statistics'],
            ].map(([icon, text]) => (
              <div key={text} style={{ display:'flex', gap:'0.5rem', fontSize:'0.85rem', color:'var(--ash)', padding:'0.3rem 0' }}>
                <span>{icon}</span><span>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick links to update data */}
      <div className="card">
        <div className="card-header"><span className="card-title">✏️ Update Profile Data</span></div>
        <div className="card-body" style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap' }}>
          {[
            ['/admin/settings',         '⚙️ Company Info'],
            ['/admin/services',         '🛡️ Services'],
            ['/admin/projects',         '🏗️ Projects'],
            ['/admin/staff',            '👥 Staff'],
            ['/admin/featured-projects','⭐ Featured Projects'],
          ].map(([path, label]) => (
            <a key={path} href={path} className="btn-sm ghost">{label}</a>
          ))}
        </div>
      </div>

      {/* Hidden iframe for PDF */}
      <iframe ref={iframeRef} style={{ display:'none', width:'100%', height:0 }} title="pdf-frame" />
    </div>
  );
}
