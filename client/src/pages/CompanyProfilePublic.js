import React, { useEffect, useState, useCallback, useRef } from 'react';
import Footer from '../components/Footer';

// Public company profile page — anyone can view and download
// Data fetched from public endpoints only
export default function CompanyProfilePublic() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [preview, setPreview] = useState(false);
  const [previewHtml, setPreviewHtml] = useState('');
  const iframeRef = useRef();
  const previewRef = useRef();

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [servicesRes, projectsRes, staffRes] = await Promise.all([
        fetch('/api/services'),
        fetch('/api/projects'),
        fetch('/api/admin/staff').then(r => r.ok ? r.json() : { data: [] }).catch(() => ({ data: [] })),
      ]);
      const services = await servicesRes.json();
      const projects = await projectsRes.json();
      setData({
        services: services.success ? services.data : [],
        projects: projects.success ? projects.data : [],
        staff:    staffRes.data || [],
        settings: {
          COMPANY_NAME:    'V K Engineering',
          COMPANY_PHONE1:  '8299138247',
          COMPANY_PHONE2:  '9839452401',
          COMPANY_EMAIL:   'shuklavinod751@gmail.com',
          COMPANY_ADDRESS: 'Moh. Nichi Bhood, Ward No.8, Near PWD, Gola Gokarannath, Kheri, UP – 262802',
          GST:  '09CDLPS0999C1Z0',
          PAN:  'CDLPS0999C',
          PF:   'UPLKO1694564000',
          ESIC: '30000662580001019',
        },
      });
    } catch(e) { console.error(e); }
    setLoading(false);
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  // Load logo as base64
  const getLogoData = async () => {
    try {
      const logoModule = await import('../assets/logo.png');
      return new Promise(resolve => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const c = document.createElement('canvas');
          c.width = img.width; c.height = img.height;
          c.getContext('2d').drawImage(img, 0, 0);
          resolve(c.toDataURL('image/png'));
        };
        img.onerror = () => resolve(null);
        img.src = logoModule.default;
      });
    } catch(e) { return null; }
  };

  const buildHtml = async () => {
    if (!data) return '';
    const logoData = await getLogoData();
    const { settings, services, projects, staff } = data;
    const totalStaff = staff.reduce((s, x) => s + (x.quantity || 0), 0);
    const logoImg = logoData ? `<img src="${logoData}" class="logo-img" alt="logo" />` : '<div class="logo-placeholder">VKE</div>';

    const serviceRows = services.map(s => `
      <div class="svc-block">
        <div class="svc-icon">${s.icon}</div>
        <div><div class="svc-title">${s.title}</div><div class="svc-summary">${s.summary}</div>${s.body ? `<div class="svc-body">${s.body}</div>` : ''}</div>
      </div>`).join('');

    const projectRows = projects.slice(0, 12).map(p => `
      <tr><td>${String(p.no).padStart(2,'0')}</td><td><strong>${p.name}</strong></td><td>${p.location}</td><td>${p.system}</td><td class="status-${p.status}">${p.status}</td></tr>`).join('');

    const staffRows = staff.map(s => `
      <tr><td>${s.icon} ${s.role}</td><td style="text-align:center;font-weight:bold">${s.quantity}</td></tr>`).join('');

    return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><title>${settings.COMPANY_NAME} — Company Profile</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
@page{size:A4;margin:15mm 12mm}
body{font-family:Arial,sans-serif;color:#1a1a2e;background:#fff;font-size:10pt;line-height:1.4}
.cover{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:linear-gradient(135deg,#0f1623 0%,#1a2235 60%,#0d1520 100%);color:#fff;page-break-after:always;position:relative;padding:40px}
.cover-badge{border:1px solid rgba(41,169,225,0.5);color:#29A9E1;padding:4px 16px;font-size:8pt;letter-spacing:4px;text-transform:uppercase;margin-bottom:24px;display:inline-block}
.logo-img{width:130px;height:130px;object-fit:contain;border-radius:50%;border:3px solid #29A9E1;margin-bottom:20px}
.logo-placeholder{width:130px;height:130px;border-radius:50%;background:rgba(41,169,225,0.2);border:3px solid #29A9E1;display:flex;align-items:center;justify-content:center;font-size:2.5rem;font-weight:900;color:#29A9E1;margin:0 auto 20px}
.cover h1{font-size:2.5rem;font-weight:900;letter-spacing:4px;text-transform:uppercase;color:#fff;margin-bottom:8px}
.cover h1 span{color:#29A9E1}
.cover-tagline{font-size:10pt;color:rgba(255,255,255,0.6);letter-spacing:2px;text-transform:uppercase;margin-bottom:28px}
.cover-divider{width:60px;height:3px;background:#29A9E1;margin:20px auto}
.cover-contact{margin-top:32px;padding:18px 36px;border:1px solid rgba(41,169,225,0.3);border-radius:4px}
.cover-contact p{color:rgba(255,255,255,0.7);font-size:9pt;margin:4px 0}
.cover-contact strong{color:#fff}
.section{margin-bottom:24px;page-break-inside:avoid}
.section-header{display:flex;align-items:center;gap:10px;margin-bottom:12px;padding-bottom:8px;border-bottom:2px solid #29A9E1}
.section-title{font-size:12pt;font-weight:900;text-transform:uppercase;letter-spacing:2px;color:#0f1623}
.section-sub{font-size:8pt;color:#29A9E1;letter-spacing:1px;text-transform:uppercase;margin-left:auto}
.about-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px}
.about-box{background:#f8fafc;border:1px solid #e5e7eb;border-radius:4px;padding:12px}
.about-box-label{font-size:7pt;color:#6b7280;letter-spacing:2px;text-transform:uppercase;margin-bottom:3px}
.about-box-value{font-size:10pt;font-weight:700;color:#0f1623}
.about-para{font-size:9.5pt;color:#374151;line-height:1.65;margin-bottom:10px}
.tagline{font-size:12pt;font-weight:700;font-style:italic;color:#29A9E1;text-align:center;padding:12px;border:1px solid rgba(41,169,225,0.3);background:rgba(41,169,225,0.04);border-radius:4px;margin:14px 0}
.stats-bar{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}
.stat-box{background:#0f1623;color:#fff;padding:12px;border-radius:4px;text-align:center}
.stat-box .num{font-size:1.6rem;font-weight:900;color:#29A9E1;line-height:1}
.stat-box .lbl{font-size:7pt;color:rgba(255,255,255,0.6);text-transform:uppercase;letter-spacing:1px;margin-top:4px}
.svc-block{display:flex;gap:12px;margin-bottom:12px;padding:10px;background:#f8fafc;border-left:3px solid #29A9E1;page-break-inside:avoid}
.svc-icon{font-size:1.3rem;flex-shrink:0;margin-top:2px}
.svc-title{font-size:10pt;font-weight:800;color:#0f1623;margin-bottom:3px;text-transform:uppercase}
.svc-summary{font-size:9pt;color:#29A9E1;font-style:italic;margin-bottom:4px}
.svc-body{font-size:8.5pt;color:#4b5563;line-height:1.5}
.proj-table{width:100%;border-collapse:collapse;font-size:8.5pt}
.proj-table th{background:#0f1623;color:#fff;padding:7px 10px;text-align:left;font-size:7.5pt;letter-spacing:1px;text-transform:uppercase}
.proj-table td{padding:7px 10px;border-bottom:1px solid #f1f5f9;vertical-align:top}
.proj-table tr:nth-child(even) td{background:#f8fafc}
.status-completed{color:#166534;font-weight:bold}
.status-ongoing{color:#92400e;font-weight:bold}
.status-upcoming{color:#1e40af;font-weight:bold}
.staff-table{width:100%;border-collapse:collapse;font-size:9pt}
.staff-table th{background:#1a2235;color:#fff;padding:8px 14px;text-align:left;font-size:8pt;letter-spacing:1px;text-transform:uppercase}
.staff-table td{padding:9px 14px;border-bottom:1px solid #f1f5f9}
.staff-table tr:nth-child(even) td{background:#f8fafc}
.staff-total td{background:#0f1623!important;color:#fff!important;font-weight:bold}
.pdf-footer{margin-top:28px;padding:12px;background:#0f1623;border-radius:4px;display:flex;justify-content:space-between;align-items:center;color:rgba(255,255,255,0.6);font-size:8pt}
.pdf-footer strong{color:#29A9E1}
</style></head><body>

<div class="cover">
  <div class="cover-badge">Specialist in Fire Fighting · Fire Alarm · Fabrication Work</div>
  ${logoImg}
  <h1>V K <span>Engineering</span></h1>
  <div class="cover-tagline">Fire &amp; Safety Specialists · Since 2012</div>
  <div class="cover-divider"></div>
  <div style="color:#29A9E1;font-size:0.9rem;font-weight:bold;letter-spacing:3px;text-transform:uppercase">Company Profile ${new Date().getFullYear()}</div>
  <div class="cover-contact">
    <p>📍 <strong>${settings.COMPANY_ADDRESS}</strong></p>
    <p>📞 <strong>+91 ${settings.COMPANY_PHONE1}</strong> &nbsp;|&nbsp; +91 ${settings.COMPANY_PHONE2}</p>
    <p>✉️ <strong>${settings.COMPANY_EMAIL}</strong></p>
  </div>
</div>

<div class="section">
  <div class="section-header"><span>🏢</span><div class="section-title">About Us</div><div class="section-sub">Est. 1997</div></div>
  <div class="stats-bar">
    <div class="stat-box"><div class="num">27+</div><div class="lbl">Years Experience</div></div>
    <div class="stat-box"><div class="num">${projects.length}+</div><div class="lbl">Projects</div></div>
    <div class="stat-box"><div class="num">${totalStaff}+</div><div class="lbl">Field Staff</div></div>
    <div class="stat-box"><div class="num">UP</div><div class="lbl">State-wide</div></div>
  </div>
  <p class="about-para">We have been providing services in the industry since 1997. Started our journey with Bajaj Hindusthan Limited, Gola. In 2012, we got our first firefighting project at Punjab National Bank, Lucknow. It was in 2017 that we formally established <strong>V K Engineering</strong>.</p>
  <p class="about-para"><strong>V K Engineering</strong> is one of the fastest growing Fire Protection, Engineering, Supply and Service Companies offering a total solution across Uttar Pradesh.</p>
  <div class="tagline">"Making the place around you Safer"</div>
  <div class="about-grid">
    <div class="about-box"><div class="about-box-label">GST Number</div><div class="about-box-value">${settings.GST}</div></div>
    <div class="about-box"><div class="about-box-label">PAN Number</div><div class="about-box-value">${settings.PAN}</div></div>
    <div class="about-box"><div class="about-box-label">PF Number</div><div class="about-box-value">${settings.PF}</div></div>
    <div class="about-box"><div class="about-box-label">ESIC Number</div><div class="about-box-value">${settings.ESIC}</div></div>
  </div>
</div>

<div class="section">
  <div class="section-header"><span>🛡️</span><div class="section-title">Products &amp; Services</div><div class="section-sub">${services.length} Types</div></div>
  ${serviceRows}
</div>

<div class="section">
  <div class="section-header"><span>🏗️</span><div class="section-title">Major Projects</div><div class="section-sub">${projects.length}+ Total</div></div>
  <table class="proj-table">
    <thead><tr><th>#</th><th>Project Name</th><th>Location</th><th>System Installed</th><th>Status</th></tr></thead>
    <tbody>${projectRows}</tbody>
  </table>
  ${projects.length > 12 ? `<p style="text-align:center;color:#6b7280;font-size:8pt;margin-top:8px">... and ${projects.length - 12} more projects. Full list available on request.</p>` : ''}
</div>

<div class="section">
  <div class="section-header"><span>👥</span><div class="section-title">Staff Details</div><div class="section-sub">${totalStaff} Total</div></div>
  <table class="staff-table">
    <thead><tr><th>Designation</th><th>Quantity</th></tr></thead>
    <tbody>
      ${staffRows}
      <tr class="staff-total"><td><strong>Total Staff</strong></td><td style="text-align:center"><strong>${totalStaff}</strong></td></tr>
    </tbody>
  </table>
</div>

<div class="section">
  <div class="section-header"><span>📞</span><div class="section-title">Contact Us</div></div>
  <div class="about-grid">
    <div class="about-box"><div class="about-box-label">Address</div><div class="about-box-value" style="font-size:9pt;font-weight:400">${settings.COMPANY_ADDRESS}</div></div>
    <div class="about-box">
      <div class="about-box-label">Phone 1</div><div class="about-box-value">+91 ${settings.COMPANY_PHONE1}</div>
      <div class="about-box-label" style="margin-top:8px">Phone 2</div><div class="about-box-value">+91 ${settings.COMPANY_PHONE2}</div>
      <div class="about-box-label" style="margin-top:8px">Email</div><div class="about-box-value" style="font-size:9pt">${settings.COMPANY_EMAIL}</div>
    </div>
  </div>
</div>

<div class="pdf-footer">
  <div><strong>V K Engineering</strong> · Company Profile · ${new Date().toLocaleDateString('en-IN')}</div>
  <div>GST: <strong>${settings.GST}</strong> · Confidential Document</div>
</div>
</body></html>`;
  };

  const handlePreview = async () => {
    setGenerating(true);
    const html = await buildHtml();
    setPreviewHtml(html);
    setPreview(true);
    setGenerating(false);
  };

  const handleDownload = async () => {
    setGenerating(true);
    const html = await buildHtml();
    const iframe = iframeRef.current;
    const doc = iframe.contentDocument || iframe.contentWindow.document;
    doc.open(); doc.write(html); doc.close();
    await new Promise(r => setTimeout(r, 1200));
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    setGenerating(false);
  };

  if (loading) return <div className="page-loading" style={{paddingTop:120}}><div className="spinner"/><p>Loading company profile...</p></div>;

  return (
    <div style={{ paddingTop:70 }}>
      <div className="page-hero">
        <div className="grid-bg" />
        <div className="container page-hero-inner">
          <div className="section-eyebrow fade-up-d1">Download</div>
          <h1 className="fade-up-d2">Company <span>Profile</span></h1>
          <p className="fade-up-d3">Full company profile with services, projects, staff details and legal information</p>
          <div style={{ display:'flex', gap:'1rem', marginTop:'2rem', flexWrap:'wrap' }}>
            <button onClick={handlePreview} disabled={generating}
              className="btn-outline" style={{ display:'inline-flex', alignItems:'center', gap:'0.5rem' }}>
              {generating ? '⏳ Loading...' : '👁 Preview PDF'}
            </button>
            <button onClick={handleDownload} disabled={generating}
              className="btn-primary" style={{ clipPath:'none', borderRadius:4, display:'inline-flex', alignItems:'center', gap:'0.5rem' }}>
              {generating ? '⏳ Generating...' : '📄 Download PDF'}
            </button>
          </div>
        </div>
      </div>

      {/* What's inside */}
      <section style={{ padding:'3rem 0' }}>
        <div className="container">
          <h2 className="section-title" style={{ marginBottom:'2rem' }}>What's <span>Inside</span></h2>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:'1rem' }}>
            {[
              ['📋', 'About Us', 'Company history since 1997, tagline, establishment story'],
              ['🛡️', 'Services', `${data?.services?.length || 9} fire safety service types with full descriptions`],
              ['🏗️', 'Projects', `${data?.projects?.length || 48}+ completed and ongoing project references`],
              ['👥', 'Staff Details', 'Team composition, designations, total headcount'],
              ['📄', 'Legal Numbers', 'GST, PAN, PF, ESIC registration details'],
              ['📞', 'Contact Info', 'Address, phone numbers, email'],
            ].map(([icon, title, desc]) => (
              <div key={title} className="card" style={{ padding:'1.2rem' }}>
                <div style={{ fontSize:'1.8rem', marginBottom:'0.5rem' }}>{icon}</div>
                <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontWeight:700, color:'var(--white)', textTransform:'uppercase', fontSize:'0.9rem', marginBottom:'0.4rem' }}>{title}</div>
                <div style={{ color:'var(--smoke)', fontSize:'0.82rem', lineHeight:1.5 }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Preview Modal */}
      {preview && (
        <div style={{ position:'fixed', inset:0, zIndex:9999, background:'rgba(0,0,0,0.85)', display:'flex', flexDirection:'column' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0.75rem 1.5rem', background:'var(--steel-mid)', borderBottom:'1px solid rgba(255,255,255,0.1)' }}>
            <span style={{ fontFamily:'Barlow Condensed,sans-serif', fontWeight:700, color:'var(--white)', textTransform:'uppercase', letterSpacing:'0.1em' }}>
              📄 Company Profile Preview
            </span>
            <div style={{ display:'flex', gap:'0.75rem' }}>
              <button onClick={handleDownload} className="btn-sm primary" disabled={generating}>
                📄 Download / Print
              </button>
              <button onClick={() => setPreview(false)} className="btn-sm ghost">✕ Close</button>
            </div>
          </div>
          <div ref={previewRef} style={{ flex:1, overflow:'auto', padding:'1rem' }}>
            <iframe
              srcDoc={previewHtml}
              style={{ width:'100%', height:'100%', minHeight:'80vh', border:'none', background:'#fff', borderRadius:4 }}
              title="Company Profile Preview"
            />
          </div>
        </div>
      )}

      <iframe ref={iframeRef} style={{ display:'none' }} title="pdf-print" />
      <Footer />
    </div>
  );
}
