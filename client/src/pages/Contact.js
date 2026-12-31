import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import './Contact.css';

const SERVICES_LIST = [
  'Conventional Fire Alarm System','Addressable Fire Alarm System',
  'Fire Hydrant System','Sprinkler System (Water / Foam)',
  'Fire Extinguishers','Fire Exhaust & Smoke Management System',
  'Fire Doors & Fire-Rated Assemblies','CO2 / Foam Suppression System',
  'Water Mist / Dry Powder System','FM-200 Gas Extinguishing System',
  'Annual Maintenance Contract (AMC)','Fabrication Work',
  'Multiple / Full Package','Other (describe below)',
];
const BUILDING_TYPES = [
  'Commercial Office Building','Hospital / Healthcare Facility',
  'Hotel / Resort','Educational Institution','Industrial / Factory / Warehouse',
  'Government / Public Building','Residential Complex / Apartment',
  'Shopping Mall / Retail','Data Centre / IT / Telecom',
  'Metro / Transit / Infrastructure','Cold Storage / Logistics','Other',
];

const init = (user) => ({
  name: user?.name || '', company: '',
  phone: user?.phone || '', email: user?.email || '',
  location: '', service: '', buildingType: '', message: '',
});

export default function Contact() {
  const { user, authFetch } = useAuth();
  const [form, setForm]     = useState(() => init(user));
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [apiError, setApiError] = useState('');

  const validate = () => {
    const e = {};
    if (!form.name.trim())     e.name     = 'Name is required';
    if (!form.phone.trim())    e.phone    = 'Phone is required';
    else if (!/^[6-9]\d{9}$/.test(form.phone)) e.phone = 'Invalid Indian mobile number';
    if (!form.email.trim())    e.email    = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email';
    if (!form.location.trim()) e.location = 'Location is required';
    if (!form.service)         e.service  = 'Please select a service';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setStatus('loading'); setApiError('');

    try {
      // Use authFetch if logged in (attaches token to link enquiry to user)
      const res = user
        ? await authFetch('/api/enquiries', { method:'POST', body: JSON.stringify(form) })
        : await fetch('/api/enquiries', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(form) }).then(async r => ({ ok:r.ok, data:await r.json() }));

      if (res.ok || res.data?.success) {
        setStatus('success');
        setForm(init(user));
        setErrors({});
      } else {
        const msg = res.data?.errors?.[0]?.msg || res.data?.message || 'Submission failed';
        setApiError(msg);
        setStatus('idle');
      }
    } catch (err) {
      setApiError('Network error. Please try again.');
      setStatus('idle');
    }
  };

  const set = (field) => (e) => {
    setForm(f => ({...f, [field]: e.target.value}));
    setErrors(er => ({...er, [field]: ''}));
  };

  return (
    <div style={{ paddingTop: 70 }}>
      <div className="page-hero">
        <div className="grid-bg" />
        <div className="container page-hero-inner">
          <div className="section-eyebrow fade-up-d1">Get In Touch</div>
          <h1 className="fade-up-d2">Contact &amp; <span>Enquiry</span></h1>
          <p className="fade-up-d3">Send us your requirements — we respond within 24 hours with a tailored proposal</p>
        </div>
      </div>

      <section className="contact-section">
        <div className="container contact-grid">
          <div className="contact-form-area">
            <div className="form-header">
              <h2>Send an Enquiry</h2>
              <p>Fields marked <span className="req">*</span> are required.</p>
              {user && (
                <div className="alert info" style={{ marginTop:'0.75rem' }}>
                  ✓ Logged in as <strong>{user.name}</strong> — this enquiry will be linked to your account so you can track it.
                </div>
              )}
            </div>

            {status === 'success' ? (
              <div className="success-card">
                <div className="success-icon">✅</div>
                <h3>Enquiry Received!</h3>
                <p>Thank you. Our team will contact you within 24 hours.</p>
                {user && <p style={{marginTop:'0.75rem',fontSize:'0.88rem',color:'var(--vke-blue)'}}>You can track this enquiry in <Link to="/portal/enquiries" style={{color:'var(--vke-blue)',fontWeight:600}}>My Portal →</Link></p>}
                <button className="btn-primary" onClick={() => setStatus('idle')} style={{ marginTop:'1.5rem', clipPath:'none', borderRadius:4 }}>
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form className="enquiry-form" onSubmit={handleSubmit} noValidate>
                {apiError && <div className="alert error" style={{marginBottom:'1rem'}}>{apiError}</div>}
                <div className="form-row">
                  <div className="form-field">
                    <label>Full Name <span className="req">*</span></label>
                    <input type="text" className={`form-control ${errors.name?'input-err':''}`} placeholder="Your full name" value={form.name} onChange={set('name')} />
                    {errors.name && <div className="input-error">{errors.name}</div>}
                  </div>
                  <div className="form-field">
                    <label>Company / Organisation</label>
                    <input type="text" className="form-control" placeholder="Your company" value={form.company} onChange={set('company')} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-field">
                    <label>Phone Number <span className="req">*</span></label>
                    <input type="tel" className={`form-control ${errors.phone?'input-err':''}`} placeholder="98XXXXXXXX" value={form.phone} onChange={set('phone')} />
                    {errors.phone && <div className="input-error">{errors.phone}</div>}
                  </div>
                  <div className="form-field">
                    <label>Email Address <span className="req">*</span></label>
                    <input type="email" className={`form-control ${errors.email?'input-err':''}`} placeholder="you@example.com" value={form.email} onChange={set('email')} />
                    {errors.email && <div className="input-error">{errors.email}</div>}
                  </div>
                </div>
                <div className="form-field">
                  <label>Project / Site Location <span className="req">*</span></label>
                  <input type="text" className={`form-control ${errors.location?'input-err':''}`} placeholder="City, District, State" value={form.location} onChange={set('location')} />
                  {errors.location && <div className="input-error">{errors.location}</div>}
                </div>
                <div className="form-row">
                  <div className="form-field">
                    <label>Service Required <span className="req">*</span></label>
                    <select className={`form-control ${errors.service?'input-err':''}`} value={form.service} onChange={set('service')}>
                      <option value="">Select a service...</option>
                      {SERVICES_LIST.map(s => <option key={s}>{s}</option>)}
                    </select>
                    {errors.service && <div className="input-error">{errors.service}</div>}
                  </div>
                  <div className="form-field">
                    <label>Building Type</label>
                    <select className="form-control" value={form.buildingType} onChange={set('buildingType')}>
                      <option value="">Select building type...</option>
                      {BUILDING_TYPES.map(b => <option key={b}>{b}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-field">
                  <label>Message / Requirements</label>
                  <textarea className="form-control" placeholder="Describe your project, area, timeline or specific requirements..." rows={5} value={form.message} onChange={set('message')} />
                </div>
                <button type="submit" className="form-submit" disabled={status === 'loading'}>
                  {status === 'loading' ? '⏳ Submitting...' : '🔥 Submit Enquiry →'}
                </button>
                {!user && (
                  <p style={{ fontSize:'0.8rem', color:'var(--smoke)', marginTop:'0.75rem', textAlign:'center' }}>
                    <Link to="/login" style={{ color:'var(--vke-blue)' }}>Sign in</Link> to track your enquiry in real time
                  </p>
                )}
              </form>
            )}
          </div>

          <div className="contact-info-area">
            <div className="info-card">
              <div className="info-card-title">📍 Our Office</div>
              <div className="info-body">
                <strong>V K Engineering</strong><br />
                Moh. Nichi Bhood, Ward No. 8,<br />Near PWD, Gola Gokarannath,<br />
                Lakhimpur-Kheri, UP – 262802
              </div>
            </div>
            <div className="info-card">
              <div className="info-card-title">📞 Contact Numbers</div>
              <div className="info-rows">
                <a href="tel:+918299138247" className="info-row-link"><span>📱</span> +91 8299138247</a>
                <a href="tel:+919839452401" className="info-row-link"><span>📱</span> +91 9839452401</a>
                <a href="mailto:shuklavinod751@gmail.com" className="info-row-link"><span>✉️</span> shuklavinod751@gmail.com</a>
                <a href="https://wa.me/919839452401" target="_blank" rel="noreferrer" className="info-row-link"><span>💬</span> WhatsApp Us</a>
              </div>
            </div>
            <div className="info-card">
              <div className="info-card-title">🕐 Working Hours</div>
              <div className="info-body">
                <strong style={{ color:'var(--white)' }}>Monday – Saturday</strong><br />
                9:00 AM – 6:00 PM<br />
                <span style={{ color:'var(--vke-blue)', fontSize:'0.85rem', marginTop:'0.5rem', display:'block' }}>Emergency support available on request</span>
              </div>
            </div>
            {!user && (
            <div className="info-card">
              <div className="info-card-title">🔑 Track Your Enquiry</div>
              <div className="info-body">
                <p style={{ marginBottom:'0.75rem' }}>Create an account to track your enquiry status, get updates and escalate if needed.</p>
                <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap' }}>
                  <Link to="/register" className="btn-sm primary">Register</Link>
                  <Link to="/login" className="btn-sm ghost">Login</Link>
                </div>
              </div>
            </div>
            )}
            {user && (
            <div className="info-card">
              <div className="info-card-title">📋 Track Your Enquiry</div>
              <div className="info-body">
                <p style={{ marginBottom:'0.75rem' }}>You are logged in. View and track all your submitted enquiries in real time.</p>
                <Link to="/portal/enquiries" className="btn-sm primary">View My Enquiries →</Link>
              </div>
            </div>
            )}
            <a href="https://maps.google.com?q=Gola+Gokarannath+Lakhimpur+Kheri+UP" target="_blank" rel="noreferrer" className="map-link-card">
              <div className="map-card-content">
                <div className="map-icon">🗺️</div>
                <div>
                  <div className="map-title">View on Google Maps</div>
                  <div className="map-sub">Gola Gokarannath, Kheri, UP</div>
                </div>
                <div className="map-arrow">→</div>
              </div>
            </a>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
