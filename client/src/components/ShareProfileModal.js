import React, { useState } from 'react';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Asks for recipient / subject / message, builds the PDF, and posts it to the server.
// `fetcher(url, options)` — pass AuthContext's authFetch for admins (skips rate limit),
// or leave undefined for public visitors.
export default function ShareProfileModal({ companyName, buildPdf, fetcher, onClose }) {
  const [to, setTo]           = useState('');
  const [subject, setSubject] = useState(`${companyName} — Company Profile`);
  const [message, setMessage] = useState(
    `Dear Sir/Madam,\n\nPlease find attached the company profile of ${companyName} for your reference.\n\nFor any enquiry, feel free to contact us.\n\nRegards,\n${companyName}`
  );
  const [busy, setBusy]   = useState(false);
  const [error, setError] = useState('');
  const [done, setDone]   = useState('');

  const send = async () => {
    setError('');
    if (!EMAIL_RE.test(to.trim())) return setError('Please enter a valid email address');
    if (!subject.trim())            return setError('Subject is required');
    setBusy(true);
    try {
      const pdfBase64 = await buildPdf();
      if (pdfBase64.length > 4 * 1024 * 1024) throw new Error('PDF is too large to email. Hide a section or reduce projects shown in Profile Settings.');
      const payload = { to: to.trim(), subject: subject.trim(), message, pdfBase64 };
      let ok, data;
      if (fetcher) {
        ({ ok, data } = await fetcher('/api/company/share-profile', { method: 'POST', body: JSON.stringify(payload) }));
      } else {
        const res = await fetch('/api/company/share-profile', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
        });
        ok = res.ok;
        data = await res.json().catch(() => ({ message: res.status === 413 ? 'PDF is too large to email.' : 'Unexpected server response' }));
      }
      if (ok) setDone(data.message || 'Email sent');
      else setError(data.message || 'Could not send the email');
    } catch (e) {
      setError(e.message || 'Could not send the email');
    }
    setBusy(false);
  };

  return (
    <div className="modal-overlay" style={{ zIndex: 10000 }} onClick={e => e.target === e.currentTarget && !busy && onClose()}>
      <div className="modal" style={{ maxWidth: 520 }}>
        <div className="modal-header">
          <h3>✉️ Email Company Profile</h3>
          <button className="modal-close" onClick={onClose} disabled={busy}>×</button>
        </div>
        <div className="modal-body">
          {done ? (
            <>
              <div className="alert success">✅ {done}</div>
              <button className="btn-sm primary" onClick={onClose}>Close</button>
            </>
          ) : (
            <>
              {error && <div className="alert error" style={{ marginBottom: '1rem' }}>{error}</div>}
              <div className="form-field">
                <label>Send to (email) <span className="req">*</span></label>
                <input className="input" type="email" placeholder="client@example.com" value={to}
                  onChange={e => setTo(e.target.value)} disabled={busy} autoFocus />
              </div>
              <div className="form-field">
                <label>Subject <span className="req">*</span></label>
                <input className="input" value={subject} maxLength={150} onChange={e => setSubject(e.target.value)} disabled={busy} />
              </div>
              <div className="form-field">
                <label>Message</label>
                <textarea className="input" rows={7} value={message} maxLength={2000}
                  onChange={e => setMessage(e.target.value)} disabled={busy} style={{ resize: 'vertical' }} />
              </div>
              <p style={{ color: 'var(--smoke)', fontSize: '0.8rem', marginBottom: '1rem' }}>
                The company profile PDF is attached automatically.
              </p>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button className="btn-sm primary" onClick={send} disabled={busy}>
                  {busy ? '⏳ Preparing & sending…' : '📨 Send PDF'}
                </button>
                <button className="btn-sm ghost" onClick={onClose} disabled={busy}>Cancel</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
