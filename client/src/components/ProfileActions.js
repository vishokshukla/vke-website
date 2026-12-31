import React, { useEffect, useState, useCallback, useRef } from 'react';
import ShareProfileModal from './ShareProfileModal';
import { buildProfileHtml, fetchLogoData, printProfile, profileToPdfBase64 } from '../utils/profilePdf';

// Loads the live profile from /api/company/profile and renders
// Preview / Download / Email buttons (+ preview modal).
// Props: authFetch (admin only), onLoaded(profile), buttonClass overrides.
export default function ProfileActions({ authFetch, onLoaded, variant = 'public' }) {
  const [profile, setProfile] = useState(null);
  const [error, setError]     = useState('');
  const [busy, setBusy]       = useState(false);
  const [previewHtml, setPreviewHtml] = useState('');
  const [share, setShare]     = useState(false);
  const iframeRef = useRef();

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await fetch('/api/company/profile');
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || 'Could not load profile');
      setProfile(json.data);
      onLoaded && onLoaded(json.data);
    } catch (e) { setError(e.message || 'Could not load company profile'); }
  }, [onLoaded]);

  useEffect(() => { load(); }, [load]);

  const preview = async () => {
    setBusy(true);
    setPreviewHtml(buildProfileHtml(profile, await fetchLogoData()));
    setBusy(false);
  };
  const download = async () => {
    setBusy(true);
    try { await printProfile(profile, iframeRef.current); } catch (e) { setError('Could not generate the PDF'); }
    setBusy(false);
  };

  const small = variant === 'admin';
  const primary = { clipPath: 'none', borderRadius: 4, display: 'inline-flex', alignItems: 'center', gap: '0.5rem' };
  const canEmail = profile && (profile.sections.emailShare || authFetch);

  return (
    <>
      {error && (
        <div className="alert error" style={{ marginBottom: '1rem' }}>
          {error} <button className="btn-sm ghost" onClick={load} style={{ marginLeft: 8 }}>Retry</button>
        </div>
      )}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: small ? 0 : '2rem' }}>
        <button onClick={preview} disabled={!profile || busy} className="btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          {busy ? '⏳ Loading...' : '👁 Preview PDF'}
        </button>
        <button onClick={download} disabled={!profile || busy} className="btn-primary" style={primary}>
          📄 Download PDF
        </button>
        {canEmail && (
          <button onClick={() => setShare(true)} disabled={!profile || busy} className="btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            ✉️ Email PDF
          </button>
        )}
      </div>

      {previewHtml && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.85)', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1.5rem', background: 'var(--steel-mid)', borderBottom: '1px solid rgba(255,255,255,0.1)', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ fontFamily: 'Barlow Condensed,sans-serif', fontWeight: 700, color: 'var(--white)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>📄 Company Profile Preview</span>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={download} className="btn-sm primary" disabled={busy}>📄 Download / Print</button>
              {canEmail && <button onClick={() => setShare(true)} className="btn-sm ghost">✉️ Email</button>}
              <button onClick={() => setPreviewHtml('')} className="btn-sm ghost">✕ Close</button>
            </div>
          </div>
          <div style={{ flex: 1, overflow: 'auto', padding: '1rem' }}>
            <iframe srcDoc={previewHtml} title="Company Profile Preview"
              style={{ width: '100%', height: '100%', minHeight: '80vh', border: 'none', background: '#fff', borderRadius: 4 }} />
          </div>
        </div>
      )}

      {share && profile && (
        <ShareProfileModal
          companyName={profile.company.COMPANY_NAME}
          fetcher={authFetch}
          buildPdf={() => profileToPdfBase64(profile)}
          onClose={() => setShare(false)}
        />
      )}

      <iframe ref={iframeRef} style={{ display: 'none' }} title="pdf-print" />
    </>
  );
}
