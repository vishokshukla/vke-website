import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';

const GROUPS = {
  notifications: {
    label: '🔔 Notification Credentials',
    desc: 'Configure email, SMS and WhatsApp alert credentials. Changes take effect immediately.',
    fields: [
      { key:'GMAIL_USER',       label:'Gmail Address',        type:'email',    placeholder:'you@gmail.com',        sensitive:false, help:'The Gmail account used to send email alerts' },
      { key:'GMAIL_PASS',       label:'Gmail App Password',   type:'password', placeholder:'16-char app password', sensitive:true,  help:'Generate at myaccount.google.com → Security → App Passwords' },
      { key:'NOTIFY_EMAIL',     label:'Alert Recipient Email',type:'email',    placeholder:'notify@example.com',   sensitive:false, help:'Email address that receives enquiry alerts' },
      { key:'NOTIFY_PHONE',     label:'Alert Phone (SMS)',    type:'text',     placeholder:'9839452401',           sensitive:false, help:'10-digit mobile number for SMS alerts (no +91)' },
      { key:'FAST2SMS_KEY',     label:'Fast2SMS API Key',     type:'password', placeholder:'Your Fast2SMS key',    sensitive:true,  help:'Get free key at fast2sms.com — 500 SMS/month free' },
      { key:'CALLMEBOT_PHONE',  label:'CallMeBot Phone',      type:'text',     placeholder:'919839452401',         sensitive:false, help:'WhatsApp number with country code (91XXXXXXXXXX)' },
      { key:'CALLMEBOT_APIKEY', label:'CallMeBot API Key',    type:'password', placeholder:'Your CallMeBot key',   sensitive:true,  help:'Free WhatsApp alerts. Activate by messaging +34 644 59 72 53' },
      { key:'TWILIO_SID',       label:'Twilio Account SID',   type:'password', placeholder:'ACxxxxx...',           sensitive:true,  help:'Optional — from twilio.com/console' },
      { key:'TWILIO_TOKEN',     label:'Twilio Auth Token',    type:'password', placeholder:'Your Twilio token',    sensitive:true,  help:'Optional — from twilio.com/console' },
      { key:'TWILIO_WA_FROM',   label:'Twilio WhatsApp From', type:'text',     placeholder:'whatsapp:+14155238886',sensitive:false, help:'Twilio WhatsApp sandbox or approved number' },
      { key:'TWILIO_WA_TO',     label:'Twilio WhatsApp To',   type:'text',     placeholder:'whatsapp:+919839452401',sensitive:false,help:'Your WhatsApp number with +91' },
    ],
  },
  company: {
    label: '🏢 Company Information',
    desc: 'Update company details shown on the website and in notifications.',
    fields: [
      { key:'COMPANY_NAME',    label:'Company Name',  type:'text',  placeholder:'V K Engineering',                sensitive:false },
      { key:'COMPANY_PHONE1',  label:'Phone 1',       type:'text',  placeholder:'8299138247',                     sensitive:false },
      { key:'COMPANY_PHONE2',  label:'Phone 2',       type:'text',  placeholder:'9839452401',                     sensitive:false },
      { key:'COMPANY_EMAIL',   label:'Company Email', type:'email', placeholder:'info@vkengineering.in',          sensitive:false },
      { key:'COMPANY_ADDRESS', label:'Address',       type:'textarea', placeholder:'Full address...',             sensitive:false },
    ],
  },
  sla: {
    label: '⏱️ SLA & Escalation Rules',
    desc: 'Configure response time targets and when escalations are triggered automatically.',
    fields: [
      { key:'SLA_RESPONSE_HOURS',  label:'Response SLA (hours)',        type:'number', placeholder:'24',  sensitive:false, help:'Target hours to first respond to new enquiry' },
      { key:'SLA_ESCALATION_DAYS', label:'Auto-escalation trigger (days)', type:'number', placeholder:'2', sensitive:false, help:'Days without response before flagging as overdue' },
    ],
  },
};

export default function AdminSettings() {
  const { authFetch } = useAuth();
  const [values, setValues]   = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [alert, setAlert]     = useState(null);
  const [showPw, setShowPw]   = useState({});
  const [activeGroup, setActiveGroup] = useState('notifications');

  const showAlert = (type, msg) => { setAlert({ type, msg }); setTimeout(() => setAlert(null), 4000); };

  const load = useCallback(async () => {
    setLoading(true);
    const { ok, data } = await authFetch('/api/admin/settings');
    if (ok) {
      const map = {};
      data.data.forEach(s => { map[s.key] = s.value === '••••••••' ? '' : (s.value || ''); });
      setValues(map);
    }
    setLoading(false);
  }, [authFetch]);

  useEffect(() => { load(); }, [load]);

  const handleChange = (key, val) => setValues(v => ({ ...v, [key]: val }));

  const save = async () => {
    setSaving(true);
    const group = GROUPS[activeGroup];
    const settings = group.fields.map(f => ({
      key: f.key, value: values[f.key] ?? '', group: activeGroup,
      label: f.label, sensitive: f.sensitive,
    })).filter(s => s.value !== '');   // only save non-empty values

    const { ok } = await authFetch('/api/admin/settings/bulk', { method:'POST', body: JSON.stringify({ settings }) });
    if (ok) showAlert('success', `${group.label} saved successfully`);
    else    showAlert('error', 'Failed to save settings');
    setSaving(false);
  };

  const testEmail = async () => {
    setSaving(true);
    const { ok, data } = await authFetch('/api/health');
    showAlert(ok ? 'info' : 'error', ok ? `Server OK — DB: ${data.database}` : 'Server check failed');
    setSaving(false);
  };

  if (loading) return <div className="page-loading"><div className="spinner"/><p>Loading settings...</p></div>;

  const group = GROUPS[activeGroup];

  return (
    <div>
      <div style={{ marginBottom:'1.5rem' }}>
        <div className="section-eyebrow">Configuration</div>
        <h1 style={{ fontFamily:'Barlow Condensed, sans-serif', fontSize:'2rem', fontWeight:700, textTransform:'uppercase', color:'var(--white)', margin:0 }}>Settings</h1>
      </div>

      {alert && <div className={`alert ${alert.type}`}>{alert.msg}</div>}

      <div style={{ display:'grid', gridTemplateColumns:'220px 1fr', gap:'1.5rem' }}>
        {/* Sidebar tabs */}
        <div className="card" style={{ padding:'0.5rem', height:'fit-content' }}>
          {Object.entries(GROUPS).map(([key, g]) => (
            <button key={key} onClick={() => setActiveGroup(key)}
              style={{ display:'block', width:'100%', textAlign:'left', padding:'0.75rem 1rem', background:activeGroup===key?'rgba(41,169,225,0.1)':'transparent',
                borderLeft:`3px solid ${activeGroup===key?'var(--vke-blue)':'transparent'}`, border:'none', borderRadius:4,
                fontFamily:'Barlow Condensed, sans-serif', fontSize:'0.82rem', fontWeight:600, letterSpacing:'0.06em',
                color:activeGroup===key?'var(--vke-blue)':'var(--smoke)', cursor:'pointer', transition:'all 0.15s', marginBottom:2 }}>
              {g.label}
            </button>
          ))}
          <div style={{ borderTop:'1px solid rgba(255,255,255,0.06)', marginTop:'0.5rem', paddingTop:'0.5rem' }}>
            <button onClick={testEmail} className="btn-sm ghost" style={{ width:'100%', justifyContent:'center' }}>
              🔍 Check Server Health
            </button>
          </div>
        </div>

        {/* Settings form */}
        <div className="card">
          <div className="card-header">
            <div>
              <span className="card-title">{group.label}</span>
              <p style={{ color:'var(--smoke)', fontSize:'0.82rem', marginTop:'0.3rem', fontStyle:'italic' }}>{group.desc}</p>
            </div>
          </div>
          <div className="card-body">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.2rem' }}>
              {group.fields.map(f => (
                <div key={f.key} className="form-field" style={{ margin:0, gridColumn: f.type==='textarea'?'1/-1':undefined }}>
                  <label>
                    {f.label}
                    {f.sensitive && <span style={{ color:'var(--warning)', fontSize:'0.65rem', marginLeft:6, fontFamily:'Barlow Condensed, sans-serif', letterSpacing:'0.1em' }}>SENSITIVE</span>}
                  </label>
                  {f.type === 'textarea' ? (
                    <textarea className="input" rows={3} placeholder={f.placeholder} value={values[f.key]||''} onChange={e=>handleChange(f.key, e.target.value)} />
                  ) : (
                    <div style={{ position:'relative' }}>
                      <input
                        className="input"
                        type={f.sensitive && !showPw[f.key] ? 'password' : (f.type==='password'?'text':f.type)}
                        placeholder={values[f.key]?'(saved — type to change)':f.placeholder}
                        value={values[f.key]||''}
                        onChange={e=>handleChange(f.key, e.target.value)}
                        style={{ paddingRight: f.sensitive ? '3rem' : '1rem' }}
                      />
                      {f.sensitive && (
                        <button type="button" onClick={()=>setShowPw(p=>({...p,[f.key]:!p[f.key]}))}
                          style={{ position:'absolute', right:'0.75rem', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'var(--smoke)', fontSize:'0.9rem' }}>
                          {showPw[f.key] ? '🙈' : '👁️'}
                        </button>
                      )}
                    </div>
                  )}
                  {f.help && <div style={{ fontSize:'0.72rem', color:'var(--smoke)', marginTop:'0.3rem', fontStyle:'italic' }}>{f.help}</div>}
                </div>
              ))}
            </div>

            <div style={{ marginTop:'1.5rem', display:'flex', gap:'0.75rem' }}>
              <button className="btn-primary" onClick={save} disabled={saving}
                style={{ clipPath:'none', borderRadius:4, padding:'0.75rem 2rem' }}>
                {saving ? '💾 Saving...' : '💾 Save Settings'}
              </button>
              <button className="btn-sm ghost" onClick={load}>↺ Reset</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
