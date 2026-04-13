import React, { useState } from 'react';
import Footer from '../components/Footer';
import './Contact.css';

const SERVICES_LIST = [
  'Conventional Fire Alarm System',
  'Addressable Fire Alarm System',
  'Fire Hydrant System',
  'Sprinkler System (Water / Foam)',
  'Fire Extinguishers',
  'Fire Exhaust & Smoke Management System',
  'Fire Doors & Fire-Rated Assemblies',
  'CO2 / Foam Suppression System',
  'Water Mist / Dry Powder System',
  'FM-200 Gas Extinguishing System',
  'Annual Maintenance Contract (AMC)',
  'Fabrication Work',
  'Multiple / Full Package',
  'Other (describe below)',
];

const BUILDING_TYPES = [
  'Commercial Office Building',
  'Hospital / Healthcare Facility',
  'Hotel / Resort',
  'Educational Institution',
  'Industrial / Factory / Warehouse',
  'Government / Public Building',
  'Residential Complex / Apartment',
  'Shopping Mall / Retail',
  'Data Centre / IT / Telecom',
  'Metro / Transit / Infrastructure',
  'Cold Storage / Logistics',
  'Other',
];

const initialForm = {
  name: '', company: '', phone: '', email: '',
  location: '', service: '', buildingType: '', message: ''
};

export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = e => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setStatus('loading');
    setErrorMsg('');
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        setStatus('success');
        setForm(initialForm);
      } else {
        setStatus('error');
        setErrorMsg(data.message || 'Something went wrong. Please try again.');
      }
    } catch (err) {
      setStatus('error');
      setErrorMsg('Network error. Please check your connection and try again.');
    }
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

          {/* FORM */}
          <div className="contact-form-area">
            <div className="form-header">
              <h2>Send an Enquiry</h2>
              <p>Fields marked <span className="req">*</span> are required.</p>
            </div>

            {status === 'success' ? (
              <div className="success-card">
                <div className="success-icon">✅</div>
                <h3>Enquiry Received!</h3>
                <p>Thank you for reaching out. Our team will contact you within 24 hours to discuss your requirements.</p>
                <button className="btn-primary" onClick={() => setStatus('idle')} style={{ marginTop: '1.5rem' }}>
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form className="enquiry-form" onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name <span className="req">*</span></label>
                    <input type="text" name="name" value={form.name} onChange={handleChange}
                      placeholder="Your full name" required className="form-control" />
                  </div>
                  <div className="form-group">
                    <label>Company / Organisation</label>
                    <input type="text" name="company" value={form.company} onChange={handleChange}
                      placeholder="Your company" className="form-control" />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Phone Number <span className="req">*</span></label>
                    <input type="tel" name="phone" value={form.phone} onChange={handleChange}
                      placeholder="+91 XXXXX XXXXX" required className="form-control" />
                  </div>
                  <div className="form-group">
                    <label>Email Address <span className="req">*</span></label>
                    <input type="email" name="email" value={form.email} onChange={handleChange}
                      placeholder="you@example.com" required className="form-control" />
                  </div>
                </div>
                <div className="form-group">
                  <label>Project / Site Location <span className="req">*</span></label>
                  <input type="text" name="location" value={form.location} onChange={handleChange}
                    placeholder="City, District, State" required className="form-control" />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Service Required <span className="req">*</span></label>
                    <select name="service" value={form.service} onChange={handleChange} required className="form-control">
                      <option value="" disabled>Select a service...</option>
                      {SERVICES_LIST.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Building Type</label>
                    <select name="buildingType" value={form.buildingType} onChange={handleChange} className="form-control">
                      <option value="">Select building type...</option>
                      {BUILDING_TYPES.map(b => <option key={b}>{b}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Message / Requirements</label>
                  <textarea name="message" value={form.message} onChange={handleChange}
                    placeholder="Describe your project, approximate area, timeline or any specific requirements..."
                    className="form-control" rows={5} />
                </div>

                {status === 'error' && (
                  <div className="error-msg">⚠️ {errorMsg}</div>
                )}

                <button type="submit" className="btn-primary submit-btn" disabled={status === 'loading'}>
                  {status === 'loading' ? '⏳ Submitting...' : '🔥 Submit Enquiry →'}
                </button>
              </form>
            )}
          </div>

          {/* INFO */}
          <div className="contact-info">
            <div className="info-card">
              <div className="info-card-title">📍 Our Office</div>
              <div className="info-body">
                <strong>V K Engineering</strong><br />
                Moh. Nichi Bhood, Ward No. 8,<br />
                Near PWD, Gola Gokarannath,<br />
                Lakhimpur-Kheri, UP – 262802
              </div>
            </div>

            <div className="info-card">
              <div className="info-card-title">📞 Contact Numbers</div>
              <div className="info-rows">
                <a href="tel:+918299138247" className="info-row-link">
                  <span>📱</span> +91 8299138247
                </a>
                <a href="tel:+919839452401" className="info-row-link">
                  <span>📱</span> +91 9839452401
                </a>
                <a href="mailto:shuklavinod751@gmail.com" className="info-row-link">
                  <span>✉️</span> shuklavinod751@gmail.com
                </a>
              </div>
            </div>

            <div className="info-card">
              <div className="info-card-title">🕐 Working Hours</div>
              <div className="info-body">
                <strong style={{ color: 'var(--white)' }}>Monday – Saturday</strong><br />
                9:00 AM – 6:00 PM<br />
                <span style={{ color: 'var(--vke-blue)', fontSize: '0.85rem', marginTop: '0.5rem', display: 'block' }}>
                  Emergency support available on request
                </span>
              </div>
            </div>

            <div className="info-card">
              <div className="info-card-title">📋 Legal Details</div>
              <div className="legal-rows">
                {[['GST','09CDLPS0999C1Z0'],['PAN','CDLPS0999C'],['PF','UPLKO1694564000'],['ESIC','30000662580001019']].map(([k,v]) => (
                  <div className="legal-row" key={k}>
                    <span className="legal-key">{k}</span>
                    <span className="legal-val">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            <a
              href="https://maps.google.com?q=Gola+Gokarannath+Lakhimpur+Kheri+UP"
              target="_blank"
              rel="noreferrer"
              className="map-link-card"
            >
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
