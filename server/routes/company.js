const express   = require('express');
const mongoose  = require('mongoose');
const router    = express.Router();
const rateLimit = require('express-rate-limit');
const Settings  = require('../models/Settings');
const Staff     = require('../models/Staff');
const Service   = require('../models/Service');
const Project   = require('../models/Project');
const Tool      = require('../models/Tool');
const { protect, adminOnly, optionalAuth } = require('../middleware/auth');
const { isValidEmail, isValidPhone } = require('../utils/validate');
const { sendEmail } = require('../utils/notify');
const logger    = require('../utils/logger');

// ── Defaults (used when nothing is saved yet — no seeding needed) ──
const DEFAULT_SECTIONS = {
  about: true, stats: true, registrations: true, services: true, projects: true,
  staff: true, turnover: true, tools: true, contact: true,
  emailShare: true,   // allow public visitors to email the PDF
};
const SECTION_KEYS = Object.keys(DEFAULT_SECTIONS);

const DEFAULT_INFO = {
  coverBadge:    'Specialist in Fire Fighting · Fire Alarm · Fabrication Work',
  coverSubtitle: 'Fire & Safety Specialists · Since 2012',
  tagline:       'Making the place around you Safer',
  established:   1997,
  projectsLimit: 12,
  aboutText:
    'We have been providing services in the industry since 1997. Started our journey with Bajaj Hindusthan Limited, Gola. In 2012, we got our first firefighting project at Punjab National Bank, Lucknow. It was in 2017 that we formally established V K Engineering.\n\n' +
    'V K Engineering is one of the fastest growing Fire Protection, Engineering, Supply and Service Companies offering a total solution across Uttar Pradesh.',
};

const DEFAULT_COMPANY = {
  COMPANY_NAME:    'V K Engineering',
  COMPANY_PHONE1:  '8299138247',
  COMPANY_PHONE2:  '9839452401',
  COMPANY_EMAIL:   'shuklavinod751@gmail.com',
  COMPANY_ADDRESS: 'Moh. Nichi Bhood, Ward No.8, Near PWD, Gola Gokarannath, Kheri, UP – 262802',
};
const DEFAULT_REG = { GST: '09CDLPS0999C1Z0', PAN: 'CDLPS0999C', PF: 'UPLKO1694564000', ESIC: '30000662580001019' };

const COMPANY_KEYS = Object.keys(DEFAULT_COMPANY);
const REG_KEYS     = Object.keys(DEFAULT_REG);
const ALL_KEYS     = [...COMPANY_KEYS, ...REG_KEYS, 'PROFILE_SECTIONS', 'PROFILE_INFO', 'PROFILE_TURNOVER', 'PROFILE_PROJECT_IDS'];

async function loadSettingsMap() {
  const rows = await Settings.find({ key: { $in: ALL_KEYS } }).lean();
  const map = {};
  rows.forEach(r => { map[r.key] = r.value; });
  return map;
}

function buildConfig(map) {
  const pick = (keys, defs) => keys.reduce((o, k) => {
    o[k] = (map[k] !== undefined && map[k] !== null && map[k] !== '') ? String(map[k]) : defs[k];
    return o;
  }, {});
  return {
    sections:      { ...DEFAULT_SECTIONS, ...(map.PROFILE_SECTIONS || {}) },
    info:          { ...DEFAULT_INFO,     ...(map.PROFILE_INFO || {}) },
    company:       pick(COMPANY_KEYS, DEFAULT_COMPANY),
    registrations: pick(REG_KEYS, DEFAULT_REG),
    turnover:      Array.isArray(map.PROFILE_TURNOVER) ? map.PROFILE_TURNOVER : [],
    projectIds:    Array.isArray(map.PROFILE_PROJECT_IDS) ? map.PROFILE_PROJECT_IDS.map(String) : [],
  };
}

// Admin-chosen projects (in project-number order); none chosen → first N
function pickProjects(all, ids, limit) {
  if (ids && ids.length) {
    const set = new Set(ids);
    return all.filter(p => set.has(String(p._id)));
  }
  return all.slice(0, limit);
}

// ═══ PUBLIC: everything the Company Profile PDF needs ═══════════
// Sections switched off by the admin are NOT returned at all.
router.get('/profile', async (req, res) => {
  try {
    const [map, staff, services, projects, tools] = await Promise.all([
      loadSettingsMap(),
      Staff.find({ isActive: true }).sort('order').lean(),
      Service.find({ isActive: true }).sort('order no').lean(),
      Project.find({ isActive: true }).sort('no').select('no name location system status').lean(),
      Tool.find({ isActive: true }).sort('category order').lean(),
    ]);
    const { sections, info, company, registrations, turnover, projectIds } = buildConfig(map);
    const limit = Math.min(Math.max(parseInt(info.projectsLimit, 10) || 12, 1), 100);

    res.json({
      success: true,
      data: {
        sections, info, company,
        registrations: sections.registrations ? registrations : null,
        services:      sections.services ? services : [],
        projects:      sections.projects ? pickProjects(projects, projectIds, limit) : [],
        projectTotal:  projects.length,
        staff:         sections.staff ? staff : [],
        staffTotal:    staff.reduce((s, x) => s + (x.quantity || 0), 0),
        turnover:      sections.turnover ? turnover : [],
        tools:         sections.tools ? tools : [],
        serviceTotal:  services.length,
      },
    });
  } catch (err) {
    logger.error('company', 'Failed to build profile', { error: err.message });
    res.status(500).json({ success: false, message: 'Failed to load company profile' });
  }
});

// ═══ ADMIN: raw configuration (incl. hidden sections) ═══════════
router.get('/admin/config', protect, adminOnly, async (req, res) => {
  try {
    res.json({ success: true, data: buildConfig(await loadSettingsMap()) });
  } catch (err) { res.status(500).json({ success: false, message: 'Failed to load configuration' }); }
});

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);

router.put('/admin/config', protect, adminOnly, async (req, res) => {
  try {
    const { sections, info, company, registrations, turnover, projectIds } = req.body || {};
    const ops = [];
    const put = (key, value, group, label) => ops.push({
      updateOne: {
        filter: { key },
        update: { $set: { value, updatedBy: req.user._id }, $setOnInsert: { group, label, sensitive: false } },
        upsert: true,
      },
    });

    if (sections !== undefined) {
      if (typeof sections !== 'object' || sections === null) return res.status(400).json({ success: false, message: 'Invalid sections' });
      const out = {};
      SECTION_KEYS.forEach(k => { out[k] = sections[k] === undefined ? DEFAULT_SECTIONS[k] : !!sections[k]; });
      put('PROFILE_SECTIONS', out, 'profile', 'Profile sections visibility');
    }

    if (info !== undefined) {
      const est = parseInt(info.established, 10);
      const lim = parseInt(info.projectsLimit, 10);
      if (!(est >= 1900 && est <= new Date().getFullYear())) return res.status(400).json({ success: false, message: 'Established year is invalid' });
      if (!(lim >= 1 && lim <= 100)) return res.status(400).json({ success: false, message: 'Projects shown must be between 1 and 100' });
      put('PROFILE_INFO', {
        coverBadge:    clean(info.coverBadge, 120),
        coverSubtitle: clean(info.coverSubtitle, 120),
        tagline:       clean(info.tagline, 120),
        established:   est,
        projectsLimit: lim,
        aboutText:     clean(info.aboutText, 3000),
      }, 'profile', 'Profile content');
    }

    if (company !== undefined) {
      const c = {};
      COMPANY_KEYS.forEach(k => { c[k] = clean(company[k], 300); });
      if (!c.COMPANY_NAME) return res.status(400).json({ success: false, message: 'Company name is required' });
      if (c.COMPANY_EMAIL && !isValidEmail(c.COMPANY_EMAIL)) return res.status(400).json({ success: false, message: 'Company email is invalid' });
      for (const k of ['COMPANY_PHONE1', 'COMPANY_PHONE2']) {
        if (c[k] && !isValidPhone(c[k])) return res.status(400).json({ success: false, message: `${k === 'COMPANY_PHONE1' ? 'Phone 1' : 'Phone 2'} must be a valid 10-digit Indian mobile number` });
      }
      COMPANY_KEYS.forEach(k => put(k, c[k], 'company', k));
    }

    if (registrations !== undefined) {
      REG_KEYS.forEach(k => put(k, clean(registrations[k], 40), 'company', k));
    }

    if (projectIds !== undefined) {
      if (!Array.isArray(projectIds) || projectIds.length > 500) return res.status(400).json({ success: false, message: 'Invalid project selection' });
      const ids = [...new Set(projectIds.map(String))];
      if (!ids.every(i => mongoose.Types.ObjectId.isValid(i))) return res.status(400).json({ success: false, message: 'Invalid project selection' });
      put('PROFILE_PROJECT_IDS', ids, 'profile', 'Projects shown in profile');
    }

    if (turnover !== undefined) {
      if (!Array.isArray(turnover) || turnover.length > 30) return res.status(400).json({ success: false, message: 'Turnover must be a list of at most 30 years' });
      const rows = [];
      for (const r of turnover) {
        const year = clean(r.year, 20);
        const amount = Number(r.amount);
        if (!year) return res.status(400).json({ success: false, message: 'Every turnover row needs a financial year' });
        if (!Number.isFinite(amount) || amount < 0) return res.status(400).json({ success: false, message: `Turnover for ${year} must be a number ≥ 0` });
        rows.push({ year, amount: Math.round(amount), note: clean(r.note, 100) });
      }
      rows.sort((a, b) => b.year.localeCompare(a.year));   // newest first
      put('PROFILE_TURNOVER', rows, 'profile', 'Turnover by financial year');
    }

    if (!ops.length) return res.status(400).json({ success: false, message: 'Nothing to save' });
    await Settings.bulkWrite(ops);
    res.json({ success: true, message: 'Profile configuration saved' });
  } catch (err) {
    logger.error('company', 'Failed to save profile config', { error: err.message });
    res.status(500).json({ success: false, message: 'Failed to save configuration' });
  }
});

// ═══ ADMIN: Tools & Tackles CRUD ════════════════════════════════
function toolFields(b) {
  return {
    name:     clean(b.name, 120),
    category: clean(b.category, 60) || 'General',
    quantity: parseInt(b.quantity, 10),
    icon:     clean(b.icon, 8) || '🔧',
    note:     clean(b.note, 200),
    isActive: b.isActive === undefined ? true : !!b.isActive,
  };
}
function toolError(f) {
  if (!f.name) return 'Tool name is required';
  if (!Number.isInteger(f.quantity) || f.quantity < 0) return 'Quantity must be 0 or more';
  return null;
}

router.get('/tools', protect, adminOnly, async (req, res) => {
  try { res.json({ success: true, data: await Tool.find().sort('category order').lean() }); }
  catch (err) { res.status(500).json({ success: false, message: 'Failed to fetch tools' }); }
});

router.post('/tools', protect, adminOnly, async (req, res) => {
  try {
    const f = toolFields(req.body || {});
    const e = toolError(f);
    if (e) return res.status(400).json({ success: false, message: e });
    f.order = await Tool.countDocuments() + 1;
    res.status(201).json({ success: true, data: await Tool.create(f) });
  } catch (err) { res.status(500).json({ success: false, message: 'Failed to add tool' }); }
});

router.put('/tools/:id', protect, adminOnly, async (req, res) => {
  try {
    const f = toolFields(req.body || {});
    const e = toolError(f);
    if (e) return res.status(400).json({ success: false, message: e });
    const t = await Tool.findByIdAndUpdate(req.params.id, f, { new: true });
    if (!t) return res.status(404).json({ success: false, message: 'Tool not found' });
    res.json({ success: true, data: t });
  } catch (err) { res.status(500).json({ success: false, message: 'Failed to update tool' }); }
});

router.delete('/tools/:id', protect, adminOnly, async (req, res) => {
  try {
    const t = await Tool.findByIdAndDelete(req.params.id);
    if (!t) return res.status(404).json({ success: false, message: 'Tool not found' });
    res.json({ success: true });
  } catch (err) { res.status(500).json({ success: false, message: 'Failed to delete tool' }); }
});

// ═══ SHARE PROFILE PDF BY EMAIL ═════════════════════════════════
// The browser builds the PDF and posts it here (base64); we mail it
// through the Gmail settings already stored in the admin Settings page.
const shareLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, max: 5, standardHeaders: true, legacyHeaders: false,
  skip: req => req.user?.role === 'admin',
  message: { success: false, message: 'Too many emails sent from this device. Please try again in an hour.' },
});

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const MAX_PDF_B64 = 4 * 1024 * 1024;   // Vercel request limit is ~4.5 MB

router.post('/share-profile', optionalAuth, shareLimiter, async (req, res) => {
  try {
    const { to, subject, message, pdfBase64 } = req.body || {};
    const isAdmin = req.user?.role === 'admin';

    if (!isAdmin) {
      const map = await loadSettingsMap();
      if (!buildConfig(map).sections.emailShare)
        return res.status(403).json({ success: false, message: 'Email sharing is currently turned off.' });
    }

    const recipient = String(to || '').trim();
    if (!isValidEmail(recipient)) return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
    const subj = String(subject || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 150);
    if (!subj) return res.status(400).json({ success: false, message: 'Subject is required' });
    const body = String(message || '').trim().slice(0, 2000);

    if (typeof pdfBase64 !== 'string' || !pdfBase64.startsWith('JVBER'))   // "%PDF"
      return res.status(400).json({ success: false, message: 'Invalid PDF data' });
    if (pdfBase64.length > MAX_PDF_B64)
      return res.status(413).json({ success: false, message: 'PDF is too large to email. Reduce projects shown or hide a section.' });

    const map = await loadSettingsMap();
    const { company } = buildConfig(map);
    const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#1a1a2e;line-height:1.6">
      <div style="white-space:pre-line">${esc(body)}</div>
      <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0"/>
      <div style="font-size:12px;color:#6b7280"><strong>${esc(company.COMPANY_NAME)}</strong><br/>
      📞 +91 ${esc(company.COMPANY_PHONE1)} · ✉️ ${esc(company.COMPANY_EMAIL)}<br/>The company profile is attached as a PDF.</div></div>`;

    const sent = await sendEmail(subj, html, recipient, [{
      filename: `${company.COMPANY_NAME.replace(/[^\w\- ]+/g, '').trim() || 'Company'} Profile.pdf`,
      content: pdfBase64, encoding: 'base64', contentType: 'application/pdf',
    }]);
    if (!sent) return res.status(503).json({ success: false, message: 'Email service is not configured. Please contact the administrator.' });

    await logger.info('company', 'Company profile emailed', { to: recipient, by: isAdmin ? 'admin' : 'public', ip: req.ip });
    res.json({ success: true, message: `Profile sent to ${recipient}` });
  } catch (err) {
    await logger.error('company', 'Share profile failed', { error: err.message });
    res.status(500).json({ success: false, message: 'Could not send the email. Please try again.' });
  }
});

module.exports = router;
