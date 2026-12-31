// Shared Company Profile document builder.
// Used by the public page, the admin page and the "email PDF" feature,
// so all three always show exactly the same content.

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));

// 12500000 → "₹ 1.25 Cr", 850000 → "₹ 8.50 Lakh"
export function formatINR(n) {
  const v = Number(n) || 0;
  if (v >= 10000000) return `₹ ${(v / 10000000).toFixed(2)} Cr`;
  if (v >= 100000)   return `₹ ${(v / 100000).toFixed(2)} Lakh`;
  return `₹ ${v.toLocaleString('en-IN')}`;
}

export async function fetchLogoData() {
  try {
    const mod = await import('../assets/logo.png');
    return await new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = img.width; c.height = img.height;
        c.getContext('2d').drawImage(img, 0, 0);
        resolve(c.toDataURL('image/png'));
      };
      img.onerror = () => resolve(null);
      img.src = mod.default;
    });
  } catch (e) { return null; }
}

const CSS = (pdfMode) => `
*{box-sizing:border-box;margin:0;padding:0}
@page{size:A4;margin:15mm 12mm}
body{font-family:Arial,sans-serif;color:#1a1a2e;background:#fff;font-size:10pt;line-height:1.4}
.cover{${pdfMode ? 'height:1000px' : 'min-height:100vh'};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:linear-gradient(135deg,#0f1623 0%,#1a2235 60%,#0d1520 100%);color:#fff;page-break-after:always;padding:40px}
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
.section.allow-break{page-break-inside:auto}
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
.tbl{width:100%;border-collapse:collapse;font-size:8.5pt}
.tbl th{background:#0f1623;color:#fff;padding:7px 10px;text-align:left;font-size:7.5pt;letter-spacing:1px;text-transform:uppercase}
.tbl td{padding:7px 10px;border-bottom:1px solid #f1f5f9;vertical-align:top}
.tbl tr:nth-child(even) td{background:#f8fafc}
.tbl tr{page-break-inside:avoid}
.tbl .num{text-align:center;font-weight:bold}
.tbl .amt{text-align:right;font-weight:bold;color:#0f1623}
.tbl-total td{background:#0f1623!important;color:#fff!important;font-weight:bold}
.cat-row td{background:#e8f4fb!important;color:#0f1623;font-weight:800;font-size:8pt;text-transform:uppercase;letter-spacing:1px}
.status-completed{color:#166534;font-weight:bold}
.status-ongoing{color:#92400e;font-weight:bold}
.status-upcoming{color:#1e40af;font-weight:bold}
.pdf-footer{margin-top:28px;padding:12px;background:#0f1623;border-radius:4px;display:flex;justify-content:space-between;align-items:center;color:rgba(255,255,255,0.6);font-size:8pt}
.pdf-footer strong{color:#29A9E1}
`;

const head = (icon, title, sub) =>
  `<div class="section-header"><span>${icon}</span><div class="section-title">${esc(title)}</div>${sub ? `<div class="section-sub">${esc(sub)}</div>` : ''}</div>`;

/**
 * @param {object} p        data from GET /api/company/profile
 * @param {string} logoData data URL for the logo (optional)
 * @param {{pdfMode?:boolean}} opts pdfMode = tuned for html2pdf (email attachment)
 */
function buildProfileParts(p, logoData, opts = {}) {
  const { sections: S, info, company: C } = p;
  const reg = p.registrations;
  const year = new Date().getFullYear();
  const yearsExp = Math.max(year - (parseInt(info.established, 10) || year), 0);
  const logoImg = logoData ? `<img src="${logoData}" class="logo-img" alt="logo" />` : '<div class="logo-placeholder">VKE</div>';
  const name = C.COMPANY_NAME;

  const parts = [];

  // Cover (always)
  parts.push(`<div class="cover">
    ${info.coverBadge ? `<div class="cover-badge">${esc(info.coverBadge)}</div>` : ''}
    ${logoImg}
    <h1>${esc(name)}</h1>
    ${info.coverSubtitle ? `<div class="cover-tagline">${esc(info.coverSubtitle)}</div>` : ''}
    <div class="cover-divider"></div>
    <div style="color:#29A9E1;font-size:0.9rem;font-weight:bold;letter-spacing:3px;text-transform:uppercase">Company Profile ${year}</div>
    ${S.contact ? `<div class="cover-contact">
      ${C.COMPANY_ADDRESS ? `<p>📍 <strong>${esc(C.COMPANY_ADDRESS)}</strong></p>` : ''}
      ${C.COMPANY_PHONE1 ? `<p>📞 <strong>+91 ${esc(C.COMPANY_PHONE1)}</strong>${C.COMPANY_PHONE2 ? ` &nbsp;|&nbsp; +91 ${esc(C.COMPANY_PHONE2)}` : ''}</p>` : ''}
      ${C.COMPANY_EMAIL ? `<p>✉️ <strong>${esc(C.COMPANY_EMAIL)}</strong></p>` : ''}
    </div>` : ''}
  </div>`);

  // About (+ stats, registrations — each independently switchable)
  if (S.about || S.stats || (S.registrations && reg)) {
    const paras = String(info.aboutText || '').split(/\n\s*\n/).map(t => t.trim()).filter(Boolean)
      .map(t => `<p class="about-para">${esc(t)}</p>`).join('');
    parts.push(`<div class="section keep">
      ${head('🏢', 'About Us', S.about && info.established ? `Est. ${info.established}` : '')}
      ${S.stats ? `<div class="stats-bar">
        <div class="stat-box"><div class="num">${yearsExp}+</div><div class="lbl">Years Experience</div></div>
        <div class="stat-box"><div class="num">${p.projectTotal}+</div><div class="lbl">Projects</div></div>
        <div class="stat-box"><div class="num">${p.staffTotal}+</div><div class="lbl">Field Staff</div></div>
        <div class="stat-box"><div class="num">${p.serviceTotal}</div><div class="lbl">Services</div></div>
      </div>` : ''}
      ${S.about ? paras : ''}
      ${S.about && info.tagline ? `<div class="tagline">"${esc(info.tagline)}"</div>` : ''}
      ${S.registrations && reg ? `<div class="about-grid">
        ${[['GST Number', reg.GST], ['PAN Number', reg.PAN], ['PF Number', reg.PF], ['ESIC Number', reg.ESIC]]
          .filter(([, v]) => v).map(([l, v]) => `<div class="about-box"><div class="about-box-label">${l}</div><div class="about-box-value">${esc(v)}</div></div>`).join('')}
      </div>` : ''}
    </div>`);
  }

  if (S.services && p.services.length) {
    parts.push(`<div class="section allow-break">
      ${head('🛡️', 'Products & Services', `${p.services.length} Types`)}
      ${p.services.map(s => `<div class="svc-block"><div class="svc-icon">${esc(s.icon)}</div><div>
        <div class="svc-title">${esc(s.title)}</div><div class="svc-summary">${esc(s.summary)}</div>
        ${s.body ? `<div class="svc-body">${esc(s.body)}</div>` : ''}</div></div>`).join('')}
    </div>`);
  }

  if (S.staff && p.staff.length) {
    parts.push(`<div class="section keep">
      ${head('👥', 'Staff Details', `${p.staffTotal} Total`)}
      <table class="tbl"><thead><tr><th>Designation</th><th style="text-align:center">Quantity</th></tr></thead><tbody>
      ${p.staff.map(s => `<tr><td>${esc(s.icon)} ${esc(s.role)}</td><td class="num">${esc(s.quantity)}</td></tr>`).join('')}
      <tr class="tbl-total"><td>Total Staff</td><td style="text-align:center">${p.staffTotal}</td></tr>
      </tbody></table>
    </div>`);
  }

  if (S.turnover && p.turnover.length) {
    parts.push(`<div class="section keep">
      ${head('💰', 'Annual Turnover', `${p.turnover.length} Year${p.turnover.length > 1 ? 's' : ''}`)}
      <table class="tbl"><thead><tr><th>Financial Year</th><th style="text-align:right">Turnover</th><th>Remarks</th></tr></thead><tbody>
      ${p.turnover.map(t => `<tr><td><strong>${esc(t.year)}</strong></td><td class="amt">${esc(formatINR(t.amount))}</td><td>${esc(t.note || '')}</td></tr>`).join('')}
      </tbody></table>
    </div>`);
  }

  if (S.tools && p.tools.length) {
    const groups = {};
    p.tools.forEach(t => { (groups[t.category || 'General'] = groups[t.category || 'General'] || []).push(t); });
    const totalQty = p.tools.reduce((s, t) => s + (t.quantity || 0), 0);
    parts.push(`<div class="section allow-break">
      ${head('🧰', 'Tools & Tackles', `${p.tools.length} Items`)}
      <table class="tbl"><thead><tr><th>Equipment</th><th>Remarks</th><th style="text-align:center">Qty</th></tr></thead><tbody>
      ${Object.entries(groups).map(([cat, items]) => `<tr class="cat-row"><td colspan="3">${esc(cat)}</td></tr>` +
        items.map(t => `<tr><td>${esc(t.icon)} ${esc(t.name)}</td><td>${esc(t.note || '')}</td><td class="num">${esc(t.quantity)}</td></tr>`).join('')).join('')}
      <tr class="tbl-total"><td colspan="2">Total Equipment</td><td style="text-align:center">${totalQty}</td></tr>
      </tbody></table>
    </div>`);
  }

  if (S.contact) {
    parts.push(`<div class="section keep">
      ${head('📞', 'Contact Us')}
      <div class="about-grid">
        <div class="about-box"><div class="about-box-label">Address</div><div class="about-box-value" style="font-size:9pt;font-weight:400">${esc(C.COMPANY_ADDRESS)}</div></div>
        <div class="about-box">
          ${C.COMPANY_PHONE1 ? `<div class="about-box-label">Phone 1</div><div class="about-box-value">+91 ${esc(C.COMPANY_PHONE1)}</div>` : ''}
          ${C.COMPANY_PHONE2 ? `<div class="about-box-label" style="margin-top:8px">Phone 2</div><div class="about-box-value">+91 ${esc(C.COMPANY_PHONE2)}</div>` : ''}
          ${C.COMPANY_EMAIL ? `<div class="about-box-label" style="margin-top:8px">Email</div><div class="about-box-value" style="font-size:9pt">${esc(C.COMPANY_EMAIL)}</div>` : ''}
        </div>
      </div>
    </div>`);
  }

  if (S.projects && p.projects.length) {
    parts.push(`<div class="section allow-break">
      ${head('🏗️', 'Major Projects', `${p.projectTotal}+ Total`)}
      <table class="tbl"><thead><tr><th>#</th><th>Project Name</th><th>Location</th><th>System Installed</th><th>Status</th></tr></thead><tbody>
      ${p.projects.map(x => `<tr><td>${String(x.no).padStart(2, '0')}</td><td><strong>${esc(x.name)}</strong></td><td>${esc(x.location)}</td><td>${esc(x.system)}</td><td class="status-${esc(x.status)}">${esc(x.status)}</td></tr>`).join('')}
      </tbody></table>
      ${p.projectTotal > p.projects.length ? `<p style="text-align:center;color:#6b7280;font-size:8pt;margin-top:8px">... and ${p.projectTotal - p.projects.length} more projects. Full list available on request.</p>` : ''}
    </div>`);
  }

  parts.push(`<div class="pdf-footer">
    <div><strong>${esc(name)}</strong> · Company Profile · ${new Date().toLocaleDateString('en-IN')}</div>
    <div>${S.registrations && reg && reg.GST ? `GST: <strong>${esc(reg.GST)}</strong> · ` : ''}Confidential Document</div>
  </div>`);

  return { css: CSS(!!opts.pdfMode), body: parts.join('\n'), title: `${name} — Company Profile` };
}

export function buildProfileHtml(p, logoData, opts = {}) {
  const { css, body, title } = buildProfileParts(p, logoData, opts);
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><title>${esc(title)}</title><style>${css}</style></head><body>${body}</body></html>`;
}

// Prefix every selector with .pdfroot so the styles can't leak into the app
function scopeCss(css) {
  return css
    .replace(/@page\{[^}]*\}/g, '')
    .replace(/(^|\})\s*([^@}{][^{]*)\{/g, (m, pre, sel) =>
      pre + sel.split(',').map(x => {
        x = x.trim();
        return x === '*' ? '.pdfroot,.pdfroot *' : x === 'body' ? '.pdfroot' : `.pdfroot ${x}`;
      }).join(',') + '{');
}

// ── HTML → real PDF (base64) for the email attachment ───────────
const HTML2PDF_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
function loadHtml2Pdf() {
  if (window.html2pdf) return Promise.resolve(window.html2pdf);
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = HTML2PDF_CDN; s.async = true;
    s.onload = () => window.html2pdf ? resolve(window.html2pdf) : reject(new Error('PDF library failed to initialise'));
    s.onerror = () => reject(new Error('Could not load the PDF library. Check your internet connection.'));
    document.head.appendChild(s);
  });
}

export async function profileToPdfBase64(profile) {
  const [html2pdf, logoData] = await Promise.all([loadHtml2Pdf(), fetchLogoData()]);
  const { css, body } = buildProfileParts(profile, logoData, { pdfMode: true });

  // Styles are scoped with .pdfroot so they cannot leak into the app.
  // html2pdf lays this element out at the A4 inner width itself, so give it no fixed width/position.
  const root = document.createElement('div');
  root.className = 'pdfroot';
  root.style.cssText = 'background:#fff;padding:0 14px;box-sizing:border-box';
  root.innerHTML = `<style>${scopeCss(css)}</style>${body}`;
  try {
    await new Promise(r => setTimeout(r, 300));
    const uri = await html2pdf().set({
      margin: [10, 8, 10, 8],
      image: { type: 'jpeg', quality: 0.82 },
      html2canvas: { scale: 1.5, useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait', compress: true },
      pagebreak: { mode: ['css', 'legacy'], avoid: ['.keep', '.svc-block', 'tr', '.section-header', '.about-box', '.pdf-footer'] },
    }).from(root).outputPdf('datauristring');
    return uri.split(',')[1];
  } finally {
    root.remove();
  }
}

// Print-to-PDF (vector, selectable text) used by Download
export async function printProfile(profile, iframe) {
  const logoData = await fetchLogoData();
  const doc = iframe.contentDocument || iframe.contentWindow.document;
  doc.open(); doc.write(buildProfileHtml(profile, logoData)); doc.close();
  await new Promise(r => setTimeout(r, 1200));
  iframe.contentWindow.focus();
  iframe.contentWindow.print();
}
