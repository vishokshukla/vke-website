import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/profilePdf';

const SECTIONS = [
  ['about',         'About Us',                 'Story, tagline and established year'],
  ['stats',         'Statistics bar',           'Years of experience, projects, staff, services'],
  ['registrations', 'GST / PAN / PF / ESIC',    'Registration numbers'],
  ['services',      'Services',                 'All active services'],
  ['projects',      'Projects',                 'Project table'],
  ['staff',         'Staff details',            'Roles and headcount'],
  ['turnover',      'Annual turnover',          'Year-wise turnover table'],
  ['tools',         'Tools & Tackles',          'Equipment list'],
  ['contact',       'Contact details',          'Address, phones, email (also on the cover page)'],
  ['emailShare',    'Public “Email PDF” button', 'Let website visitors email the profile to themselves/clients'],
];

const Toggle = ({ on, onChange }) => (
  <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)}
    style={{ width: 46, height: 26, borderRadius: 13, border: 'none', cursor: 'pointer', position: 'relative', flexShrink: 0,
      background: on ? 'var(--vke-blue)' : 'rgba(255,255,255,0.15)', transition: 'background .2s' }}>
    <span style={{ position: 'absolute', top: 3, left: on ? 23 : 3, width: 20, height: 20, borderRadius: '50%', background: '#fff', transition: 'left .2s' }} />
  </button>
);

const Field = ({ label, children, help }) => (
  <div className="form-field">
    <label>{label}</label>{children}
    {help && <div style={{ color: 'var(--smoke)', fontSize: '0.75rem', marginTop: 4 }}>{help}</div>}
  </div>
);

export default function ProfileSettings() {
  const { authFetch } = useAuth();
  const [cfg, setCfg]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [alert, setAlert]     = useState(null);
  const [loadErr, setLoadErr] = useState('');
  const [allProjects, setAllProjects] = useState([]);
  const [projQ, setProjQ] = useState('');

  const showAlert = (type, msg) => { setAlert({ type, msg }); window.scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => setAlert(null), 6000); };

  const load = useCallback(async () => {
    setLoading(true); setLoadErr('');
    const [{ ok, data }, pr] = await Promise.all([authFetch('/api/company/admin/config'), authFetch('/api/admin/projects')]);
    if (pr.ok) setAllProjects((pr.data.data || []).slice().sort((a, b) => a.no - b.no));
    if (ok) setCfg(data.data); else setLoadErr(data.message || 'Could not load configuration');
    setLoading(false);
  }, [authFetch]);
  useEffect(() => { load(); }, [load]);

  const set = (group, key, val) => setCfg(c => ({ ...c, [group]: { ...c[group], [key]: val } }));
  const setTurn = (i, key, val) => setCfg(c => ({ ...c, turnover: c.turnover.map((r, j) => j === i ? { ...r, [key]: val } : r) }));
  const addYear = () => setCfg(c => {
    const y = new Date().getMonth() >= 3 ? new Date().getFullYear() : new Date().getFullYear() - 1;   // FY starts April
    return { ...c, turnover: [{ year: `${y}-${String(y + 1).slice(2)}`, amount: '', note: '' }, ...c.turnover] };
  });
  const toggleProject = (id) => setCfg(c => ({ ...c, projectIds: c.projectIds.includes(id) ? c.projectIds.filter(x => x !== id) : [...c.projectIds, id] }));
  const setProjects = (ids) => setCfg(c => ({ ...c, projectIds: ids }));
  const delYear = (i) => setCfg(c => ({ ...c, turnover: c.turnover.filter((_, j) => j !== i) }));

  const save = async () => {
    const rows = cfg.turnover;
    for (const r of rows) {
      if (!String(r.year).trim()) return showAlert('error', 'Every turnover row needs a financial year (e.g. 2024-25)');
      if (r.amount === '' || isNaN(Number(r.amount)) || Number(r.amount) < 0) return showAlert('error', `Enter a valid turnover amount for ${r.year}`);
    }
    if (new Set(rows.map(r => String(r.year).trim())).size !== rows.length) return showAlert('error', 'Each financial year can appear only once');

    setSaving(true);
    const { ok, data } = await authFetch('/api/company/admin/config', { method: 'PUT', body: JSON.stringify(cfg) });
    if (ok) { showAlert('success', 'Saved. The public profile and PDFs now use these settings.'); load(); }
    else showAlert('error', data.message || 'Failed to save');
    setSaving(false);
  };

  if (loading) return <div className="page-loading" style={{ minHeight: 300 }}><div className="spinner" /><p>Loading…</p></div>;
  if (loadErr) return <div className="alert error">{loadErr} <button className="btn-sm ghost" onClick={load}>Retry</button></div>;

  const { sections, info, company, registrations, turnover } = cfg;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div className="section-eyebrow">Configure</div>
          <h1 style={{ fontFamily: 'Barlow Condensed,sans-serif', fontSize: '2rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--white)', margin: 0 }}>Profile Settings</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/admin/company-profile" className="btn-sm ghost">📄 Preview / Email PDF</Link>
          <button className="btn-primary" onClick={save} disabled={saving} style={{ clipPath: 'none', borderRadius: 4 }}>{saving ? 'Saving…' : '💾 Save All'}</button>
        </div>
      </div>

      {alert && <div className={`alert ${alert.type}`} style={{ marginBottom: '1rem' }}>{alert.msg}</div>}

      {/* 1. WHAT TO SHOW */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header"><span className="card-title">👁 What to show in the profile</span></div>
        <div className="card-body">
          <p style={{ color: 'var(--smoke)', fontSize: '0.85rem', marginBottom: '1rem' }}>Switch a section off to remove it from the public page and from every PDF (preview, download and email).</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: '0.75rem' }}>
            {SECTIONS.map(([k, label, desc]) => (
              <div key={k} style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', padding: '0.7rem 0.9rem', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6 }}>
                <Toggle on={!!sections[k]} onChange={v => set('sections', k, v)} />
                <div><div style={{ color: 'var(--white)', fontWeight: 600, fontSize: '0.9rem' }}>{label}</div><div style={{ color: 'var(--smoke)', fontSize: '0.75rem' }}>{desc}</div></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. TURNOVER */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="card-title">💰 Annual turnover</span>
          <button className="btn-sm primary" onClick={addYear}>+ Add year</button>
        </div>
        <div className="card-body">
          <p style={{ color: 'var(--smoke)', fontSize: '0.85rem', marginBottom: '1rem' }}>Enter the amount in rupees (e.g. 12500000). It is shown as ₹ Lakh / Crore in the PDF.</p>
          {turnover.length === 0 && <div style={{ color: 'var(--smoke)', padding: '1rem 0' }}>No turnover added yet.</div>}
          {turnover.map((r, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '130px 1fr 1fr auto', gap: '0.6rem', marginBottom: '0.6rem', alignItems: 'center' }}>
              <input className="input" placeholder="2024-25" value={r.year} maxLength={20} onChange={e => setTurn(i, 'year', e.target.value)} />
              <div>
                <input className="input" type="number" min="0" placeholder="Amount in ₹" value={r.amount} onChange={e => setTurn(i, 'amount', e.target.value)} />
                {r.amount !== '' && !isNaN(Number(r.amount)) && <div style={{ color: 'var(--vke-blue)', fontSize: '0.72rem', marginTop: 2 }}>{formatINR(r.amount)}</div>}
              </div>
              <input className="input" placeholder="Remarks (optional)" value={r.note || ''} maxLength={100} onChange={e => setTurn(i, 'note', e.target.value)} />
              <button className="btn-sm danger" onClick={() => delYear(i)} title="Remove">🗑</button>
            </div>
          ))}
        </div>
      </div>

      {/* PROJECTS TO SHOW */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span className="card-title">🏗️ Projects shown in the PDF</span>
          <span style={{ color: 'var(--vke-blue)', fontSize: '0.85rem' }}>
            {cfg.projectIds.length ? `${cfg.projectIds.length} selected` : `Automatic: first ${info.projectsLimit} projects`}
          </span>
        </div>
        <div className="card-body">
          <p style={{ color: 'var(--smoke)', fontSize: '0.85rem', marginBottom: '0.8rem' }}>Tick the projects you want in the profile. With nothing ticked, the first {info.projectsLimit} projects are used. Projects always appear at the end of the PDF.</p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.8rem' }}>
            <input className="input" placeholder="🔍 Search projects…" value={projQ} onChange={e => setProjQ(e.target.value)} style={{ maxWidth: 260 }} />
            <button type="button" className="btn-sm ghost" onClick={() => setProjects(allProjects.map(p => p._id))}>Select all</button>
            <button type="button" className="btn-sm ghost" onClick={() => setProjects(allProjects.filter(p => p.isFeatured).map(p => p._id))}>Featured only</button>
            <button type="button" className="btn-sm ghost" onClick={() => setProjects([])}>Clear (automatic)</button>
          </div>
          <div style={{ maxHeight: 320, overflowY: 'auto', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6 }}>
            {allProjects.filter(p => !projQ || `${p.name} ${p.location}`.toLowerCase().includes(projQ.toLowerCase())).map(p => (
              <label key={p._id} style={{ display: 'flex', gap: '0.7rem', alignItems: 'center', padding: '0.5rem 0.8rem', borderBottom: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer', fontSize: '0.88rem', color: 'var(--ash)' }}>
                <input type="checkbox" checked={cfg.projectIds.includes(p._id)} onChange={() => toggleProject(p._id)} />
                <span style={{ color: 'var(--smoke)', width: 28 }}>{String(p.no).padStart(2, '0')}</span>
                <span style={{ color: 'var(--white)', fontWeight: 600 }}>{p.name}</span>
                <span style={{ color: 'var(--smoke)', fontSize: '0.8rem' }}>· {p.location}</span>
              </label>
            ))}
            {allProjects.length === 0 && <div style={{ padding: '1rem', color: 'var(--smoke)' }}>No projects found.</div>}
          </div>
        </div>
      </div>

      {/* 3. CONTENT */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header"><span className="card-title">📝 Profile content</span></div>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: '0 1.2rem' }}>
            <Field label="Company name"><input className="input" value={company.COMPANY_NAME} onChange={e => set('company', 'COMPANY_NAME', e.target.value)} /></Field>
            <Field label="Phone 1" help="10-digit mobile number"><input className="input" value={company.COMPANY_PHONE1} maxLength={10} onChange={e => set('company', 'COMPANY_PHONE1', e.target.value.replace(/\D/g, ''))} /></Field>
            <Field label="Phone 2"><input className="input" value={company.COMPANY_PHONE2} maxLength={10} onChange={e => set('company', 'COMPANY_PHONE2', e.target.value.replace(/\D/g, ''))} /></Field>
            <Field label="Company email"><input className="input" type="email" value={company.COMPANY_EMAIL} onChange={e => set('company', 'COMPANY_EMAIL', e.target.value)} /></Field>
          </div>
          <Field label="Address"><textarea className="input" rows={2} value={company.COMPANY_ADDRESS} onChange={e => set('company', 'COMPANY_ADDRESS', e.target.value)} /></Field>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '0 1.2rem' }}>
            {['GST', 'PAN', 'PF', 'ESIC'].map(k => (
              <Field key={k} label={`${k} number`}><input className="input" value={registrations[k]} onChange={e => set('registrations', k, e.target.value.toUpperCase())} /></Field>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: '0 1.2rem' }}>
            <Field label="Cover badge text"><input className="input" value={info.coverBadge} onChange={e => set('info', 'coverBadge', e.target.value)} /></Field>
            <Field label="Cover subtitle"><input className="input" value={info.coverSubtitle} onChange={e => set('info', 'coverSubtitle', e.target.value)} /></Field>
            <Field label="Tagline"><input className="input" value={info.tagline} onChange={e => set('info', 'tagline', e.target.value)} /></Field>
            <Field label="Established year" help="Used for “Years Experience”"><input className="input" type="number" value={info.established} onChange={e => set('info', 'established', e.target.value)} /></Field>
            <Field label="Projects listed (automatic mode)" help="Used only when no projects are ticked above"><input className="input" type="number" min="1" max="100" value={info.projectsLimit} onChange={e => set('info', 'projectsLimit', e.target.value)} /></Field>
          </div>
          <Field label="About us text" help="Leave a blank line between paragraphs"><textarea className="input" rows={7} value={info.aboutText} onChange={e => set('info', 'aboutText', e.target.value)} /></Field>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem' }}>
        <button className="btn-primary" onClick={save} disabled={saving} style={{ clipPath: 'none', borderRadius: 4 }}>{saving ? 'Saving…' : '💾 Save All'}</button>
        <Link to="/admin/tools" className="btn-sm ghost" style={{ alignSelf: 'center' }}>🧰 Manage Tools & Tackles →</Link>
      </div>
    </div>
  );
}
