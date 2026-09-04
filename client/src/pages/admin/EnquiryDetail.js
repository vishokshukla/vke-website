import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const STATUS_MAP   = { new:'badge-new', viewed:'badge-viewed', in_progress:'badge-progress', quoted:'badge-quoted', converted:'badge-converted', closed:'badge-closed', spam:'badge-spam' };
const PRIORITY_MAP = { urgent:'badge-urgent', high:'badge-high', medium:'badge-medium', low:'badge-low' };
const STATUSES     = ['new','viewed','in_progress','quoted','converted','closed','spam'];
const PRIORITIES   = ['low','medium','high','urgent'];

export default function AdminEnquiryDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { authFetch } = useAuth();
  const fileRef = useRef();

  const [enquiry, setEnquiry]     = useState(null);
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [noteText, setNoteText]   = useState('');
  const [noteInternal, setNoteInternal] = useState(true);
  const [addingNote, setAddingNote]     = useState(false);
  const [uploading, setUploading]       = useState(false);
  const [sendingQuotation, setSendingQuotation] = useState(null);
  const [alert, setAlert]   = useState(null);
  const [adminNote, setAdminNote] = useState('');
  const [form, setForm]     = useState({ status:'', priority:'' });

  const showAlert = (type, msg) => { setAlert({ type, msg }); setTimeout(() => setAlert(null), 5000); };

  const load = useCallback(async () => {
    setLoading(true);
    const { ok, data } = await authFetch(`/api/enquiries/${id}`);
    if (ok) { setEnquiry(data.data); setForm({ status:data.data.status, priority:data.data.priority }); }
    else navigate('/admin/enquiries');
    setLoading(false);
  }, [authFetch, id, navigate]);

  useEffect(() => { load(); }, [load]);

  const saveChanges = async () => {
    setSaving(true);
    const { ok } = await authFetch(`/api/enquiries/${id}`, {
      method: 'PUT', body: JSON.stringify({ ...form, adminNote }),
    });
    if (ok) { showAlert('success', 'Updated — user has been notified by email'); setAdminNote(''); load(); }
    else showAlert('error', 'Failed to update');
    setSaving(false);
  };

  const addNote = async () => {
    if (!noteText.trim()) return;
    setAddingNote(true);
    const { ok } = await authFetch(`/api/enquiries/${id}/notes`, {
      method: 'POST', body: JSON.stringify({ text: noteText, isInternal: noteInternal }),
    });
    if (ok) { setNoteText(''); showAlert('success', 'Note added'); load(); }
    else showAlert('error', 'Failed to add note');
    setAddingNote(false);
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        setUploading(true);
        const { ok } = await authFetch(`/api/enquiries/${id}/attachments`, {
          method: 'POST',
          body: JSON.stringify({
            name: file.name, data: ev.target.result,
            mimeType: file.type, size: file.size,
            isQuotation: file.name.toLowerCase().includes('quot'),
          }),
        });
        if (ok) { showAlert('success', `"${file.name}" uploaded`); load(); }
        else showAlert('error', 'Upload failed');
        setUploading(false);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const sendQuotation = async (attachmentId, attName) => {
    if (!window.confirm(`Send "${attName}" to ${enquiry.email}?`)) return;
    setSendingQuotation(attachmentId);
    const { ok, data } = await authFetch(`/api/enquiries/${id}/send-quotation/${attachmentId}`, { method:'POST' });
    if (ok) showAlert('success', data.message || 'Quotation sent! Admin notified.');
    else showAlert('error', data.message || 'Failed to send quotation');
    setSendingQuotation(null);
  };

  const deleteAttachment = async (attId) => {
    if (!window.confirm('Delete this attachment?')) return;
    await authFetch(`/api/enquiries/${id}/attachments/${attId}`, { method:'DELETE' });
    showAlert('success', 'Attachment deleted'); load();
  };

  const resolveEscalation = async (eid) => {
    const { ok } = await authFetch(`/api/enquiries/${id}/escalations/${eid}/resolve`, { method:'PUT' });
    if (ok) { showAlert('success', 'Escalation resolved'); load(); }
  };

  const deleteEnquiry = async () => {
    if (!window.confirm('Delete this enquiry permanently? This cannot be undone.')) return;
    await authFetch(`/api/enquiries/${id}`, { method:'DELETE' });
    navigate('/admin/enquiries');
  };

  if (loading) return <div className="page-loading"><div className="spinner"/><p>Loading enquiry...</p></div>;
  if (!enquiry) return null;

  const pendingEscalations = enquiry.escalations?.filter(e => !e.resolved) || [];

  return (
    <div>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', gap:'1rem', marginBottom:'1.5rem', flexWrap:'wrap' }}>
        <Link to="/admin/enquiries" className="btn-sm ghost">← Back</Link>
        <div style={{ flex:1 }}>
          <div className="section-eyebrow">Enquiry Detail</div>
          <h1 style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'1.8rem', fontWeight:700, textTransform:'uppercase', color:'var(--white)', margin:0 }}>
            {enquiry.name}
          </h1>
        </div>
        <button onClick={deleteEnquiry} className="btn-sm danger">🗑 Delete</button>
      </div>

      {alert && <div className={`alert ${alert.type}`} style={{ marginBottom:'1rem' }}>{alert.msg}</div>}

      {/* Escalation banner */}
      {pendingEscalations.length > 0 && (
        <div className="alert warning" style={{ marginBottom:'1.5rem', flexDirection:'column', alignItems:'flex-start', gap:'0.5rem' }}>
          <strong>🚨 {pendingEscalations.length} Active Escalation{pendingEscalations.length>1?'s':''}</strong>
          {pendingEscalations.map(e => (
            <div key={e._id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', width:'100%', gap:'1rem', flexWrap:'wrap' }}>
              <div>
                <span style={{ fontWeight:600 }}>{e.escalatedByName}</span>: {e.reason}
                <span style={{ marginLeft:'0.5rem', fontSize:'0.78rem', opacity:0.7 }}>
                  · {new Date(e.escalatedAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})}
                </span>
              </div>
              <button className="btn-sm success" onClick={() => resolveEscalation(e._id)}>✓ Resolve</button>
            </div>
          ))}
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:'1.5rem' }}>
        {/* ── LEFT COLUMN ────────────────────────────── */}
        <div style={{ display:'flex', flexDirection:'column', gap:'1.5rem' }}>

          {/* Contact info */}
          <div className="card">
            <div className="card-header"><span className="card-title">Contact Information</span></div>
            <div className="card-body">
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                {[
                  ['Name',     enquiry.name],
                  ['Company',  enquiry.company||'—'],
                  ['Phone',    <a href={`tel:+91${enquiry.phone}`} style={{color:'var(--vke-blue)'}}>+91 {enquiry.phone}</a>],
                  ['Email',    <a href={`mailto:${enquiry.email}`} style={{color:'var(--vke-blue)'}}>{enquiry.email}</a>],
                  ['Location', enquiry.location],
                  ['Building', enquiry.buildingType||'—'],
                  ['Service',  enquiry.service],
                  ['Source',   enquiry.source],
                  ['Submitted',new Date(enquiry.createdAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})],
                  ['User',     enquiry.submittedBy ? `${enquiry.submittedBy.name} (${enquiry.submittedBy.email||enquiry.submittedBy.phone})` : 'Guest'],
                ].map(([l,v])=>(
                  <div key={l}>
                    <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'0.65rem', letterSpacing:'0.14em', textTransform:'uppercase', color:'var(--smoke)', marginBottom:3 }}>{l}</div>
                    <div style={{ color:'var(--ash)', fontSize:'0.9rem' }}>{v}</div>
                  </div>
                ))}
              </div>
              {enquiry.message && (
                <div style={{ marginTop:'1.2rem', padding:'1rem', background:'rgba(255,255,255,0.03)', borderRadius:4, borderLeft:'3px solid var(--vke-blue)' }}>
                  <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'0.65rem', letterSpacing:'0.14em', textTransform:'uppercase', color:'var(--smoke)', marginBottom:6 }}>Message</div>
                  <div style={{ color:'var(--ash)', lineHeight:1.7, fontStyle:'italic' }}>{enquiry.message}</div>
                </div>
              )}
              <div style={{ display:'flex', gap:'0.75rem', marginTop:'1.2rem', flexWrap:'wrap' }}>
                <a href={`tel:+91${enquiry.phone}`} className="btn-sm primary">📞 Call</a>
                <a href={`https://wa.me/91${enquiry.phone}`} target="_blank" rel="noreferrer" className="btn-sm success">💬 WhatsApp</a>
                <a href={`mailto:${enquiry.email}`} className="btn-sm ghost">✉️ Email</a>
              </div>
            </div>
          </div>

          {/* Attachments & Quotation */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">📎 Attachments & Quotations</span>
              <div style={{ display:'flex', gap:'0.5rem' }}>
                <input ref={fileRef} type="file" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                  style={{ display:'none' }} onChange={handleFileUpload} />
                <button className="btn-sm primary" onClick={() => fileRef.current.click()} disabled={uploading}>
                  {uploading ? '⏳ Uploading...' : '📤 Upload File'}
                </button>
              </div>
            </div>
            <div className="card-body">
              {!enquiry.attachments?.length ? (
                <p style={{ color:'var(--smoke)', fontSize:'0.88rem', fontStyle:'italic' }}>
                  No files yet. Upload a quotation PDF to send to the customer.
                </p>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
                  {enquiry.attachments.map(att => (
                    <div key={att._id} style={{ display:'flex', alignItems:'center', gap:'1rem', padding:'0.9rem 1rem', background:'rgba(255,255,255,0.03)', borderRadius:6, border:'1px solid rgba(255,255,255,0.07)', flexWrap:'wrap' }}>
                      <span style={{ fontSize:'1.5rem' }}>{att.mimeType?.includes('pdf')?'📄':att.mimeType?.includes('image')?'🖼':'📎'}</span>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ color:'var(--white)', fontSize:'0.9rem', fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{att.name}</div>
                        <div style={{ fontSize:'0.72rem', color:'var(--smoke)', marginTop:2 }}>
                          {att.uploadedByName} · {new Date(att.createdAt).toLocaleDateString('en-IN')}
                          {att.size && ` · ${Math.round(att.size/1024)}KB`}
                          {att.isQuotation && <span style={{ marginLeft:6, color:'var(--gold)' }}>⭐ Quotation</span>}
                        </div>
                        {enquiry.notifications?.quotationSentAt && att.isQuotation && (
                          <div style={{ fontSize:'0.7rem', color:'var(--success)', marginTop:2 }}>
                            ✅ Sent to user on {new Date(enquiry.notifications.quotationSentAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})}
                          </div>
                        )}
                      </div>
                      <div style={{ display:'flex', gap:'0.5rem', flexShrink:0 }}>
                        <button className="btn-sm success"
                          onClick={() => sendQuotation(att._id, att.name)}
                          disabled={sendingQuotation === att._id}
                          title="Send this file to the customer via email">
                          {sendingQuotation === att._id ? '⏳ Sending...' : '📧 Send to User'}
                        </button>
                        <button className="btn-sm danger" onClick={() => deleteAttachment(att._id)}>🗑</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="alert info" style={{ margin:'1rem 0 0', padding:'0.6rem 0.8rem', fontSize:'0.78rem' }}>
                💡 Click <strong>"Send to User"</strong> on any file to email it to <strong>{enquiry.email}</strong> as an attachment. You will be notified when sent.
              </div>
            </div>
          </div>

          {/* Status History */}
          {enquiry.statusHistory?.length > 0 && (
            <div className="card">
              <div className="card-header"><span className="card-title">🕐 Status History</span></div>
              <div className="card-body" style={{ display:'flex', flexDirection:'column', gap:'0.6rem' }}>
                {[...enquiry.statusHistory].reverse().map((h,i) => (
                  <div key={i} style={{ display:'flex', gap:'1rem', padding:'0.6rem 0', borderBottom:'1px solid rgba(255,255,255,0.05)', alignItems:'flex-start' }}>
                    <div style={{ minWidth:70 }}>
                      <span className={`badge ${STATUS_MAP[h.to]||'badge-medium'}`}>{h.to?.replace('_',' ')}</span>
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:'0.78rem', color:'var(--smoke)' }}>
                        {h.changedByName} · {new Date(h.createdAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})}
                      </div>
                      {h.note && <div style={{ fontSize:'0.82rem', color:'var(--ash)', marginTop:2, fontStyle:'italic' }}>{h.note}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          <div className="card">
            <div className="card-header"><span className="card-title">📝 Internal Notes</span></div>
            <div className="card-body">
              {enquiry.notes?.length > 0 ? (
                <div style={{ marginBottom:'1rem', display:'flex', flexDirection:'column', gap:'0.75rem' }}>
                  {enquiry.notes.map(n => (
                    <div key={n._id} style={{ padding:'0.9rem 1rem', background:'rgba(255,255,255,0.03)', borderRadius:6, borderLeft:`3px solid ${n.isInternal?'rgba(41,169,225,0.3)':'rgba(34,197,94,0.4)'}` }}>
                      <div style={{ color:'var(--ash)', fontSize:'0.9rem', lineHeight:1.6 }}>{n.text}</div>
                      <div style={{ fontSize:'0.72rem', color:'var(--smoke)', marginTop:4, display:'flex', gap:'0.5rem' }}>
                        <span>{n.addedByName}</span>
                        <span>·</span>
                        <span>{new Date(n.createdAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})}</span>
                        <span>·</span>
                        <span style={{ color: n.isInternal ? 'var(--smoke)' : 'var(--success)' }}>{n.isInternal ? '🔒 Internal' : '👤 Visible to user'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color:'var(--smoke)', fontSize:'0.88rem', marginBottom:'1rem', fontStyle:'italic' }}>No notes yet</p>
              )}
              <div style={{ display:'flex', gap:'0.75rem', flexDirection:'column' }}>
                <textarea className="input" rows={2} placeholder="Add an internal note..." value={noteText} onChange={e => setNoteText(e.target.value)} />
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'0.5rem' }}>
                  <label style={{ display:'flex', alignItems:'center', gap:'0.5rem', fontSize:'0.78rem', color:'var(--smoke)', cursor:'pointer' }}>
                    <input type="checkbox" checked={noteInternal} onChange={e => setNoteInternal(e.target.checked)} />
                    Internal only (not visible to user)
                  </label>
                  <button className="btn-sm primary" onClick={addNote} disabled={addingNote || !noteText.trim()}>
                    {addingNote ? 'Adding...' : 'Add Note'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT COLUMN ───────────────────────────── */}
        <div style={{ display:'flex', flexDirection:'column', gap:'1.5rem' }}>

          {/* Status update */}
          <div className="card">
            <div className="card-header"><span className="card-title">Update Status</span></div>
            <div className="card-body" style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
              <div>
                <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'0.65rem', letterSpacing:'0.14em', textTransform:'uppercase', color:'var(--smoke)', marginBottom:6 }}>Current</div>
                <span className={`badge ${STATUS_MAP[enquiry.status]}`} style={{ fontSize:'0.82rem', padding:'0.3rem 0.8rem' }}>{enquiry.status.replace('_',' ')}</span>
              </div>
              <div className="form-field" style={{ margin:0 }}>
                <label>New Status</label>
                <select className="input" value={form.status} onChange={e => setForm(f=>({...f,status:e.target.value}))}>
                  {STATUSES.map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
                </select>
              </div>
              <div className="form-field" style={{ margin:0 }}>
                <label>Priority</label>
                <select className="input" value={form.priority} onChange={e => setForm(f=>({...f,priority:e.target.value}))}>
                  {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="form-field" style={{ margin:0 }}>
                <label>Message to User (optional)</label>
                <textarea className="input" rows={3} placeholder="A personal message sent with the status update email..." value={adminNote} onChange={e => setAdminNote(e.target.value)} />
                <div style={{ fontSize:'0.72rem', color:'var(--smoke)', marginTop:'0.3rem' }}>This message will be included in the user's notification email</div>
              </div>
              <button className="btn-primary" onClick={saveChanges} disabled={saving}
                style={{ clip:'none', clipPath:'none', borderRadius:4, justifyContent:'center', padding:'0.75rem' }}>
                {saving ? 'Saving...' : '💾 Save & Notify User'}
              </button>
            </div>
          </div>

          {/* Notifications sent */}
          <div className="card">
            <div className="card-header"><span className="card-title">Notification Status</span></div>
            <div className="card-body" style={{ display:'flex', flexDirection:'column', gap:'0.5rem' }}>
              {[
                ['📧 Admin Email', enquiry.notifications?.emailSent],
                ['📱 Admin SMS',   enquiry.notifications?.smsSent],
                ['💬 Admin WA',    enquiry.notifications?.whatsappSent],
                ['✉️ User Email',  enquiry.notifications?.userEmailSent],
              ].map(([label, sent]) => (
                <div key={label} style={{ display:'flex', alignItems:'center', gap:'0.5rem', fontSize:'0.82rem' }}>
                  <span style={{ color: sent ? 'var(--success)' : 'var(--danger)' }}>{sent ? '✅' : '❌'}</span>
                  <span style={{ color:'var(--smoke)' }}>{label}</span>
                </div>
              ))}
              {enquiry.notifications?.quotationSentAt && (
                <div style={{ marginTop:'0.5rem', fontSize:'0.78rem', color:'var(--success)' }}>
                  📄 Quotation sent: {new Date(enquiry.notifications.quotationSentAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})}
                </div>
              )}
              {enquiry.notifications?.errors?.length > 0 && (
                <div style={{ marginTop:'0.5rem' }}>
                  {enquiry.notifications.errors.map((e,i) => (
                    <div key={i} className="alert error" style={{ margin:0, marginTop:4, padding:'0.4rem 0.7rem', fontSize:'0.75rem' }}>{e}</div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* SLA */}
          <div className="card">
            <div className="card-header"><span className="card-title">⏱ SLA Tracking</span></div>
            <div className="card-body" style={{ display:'flex', flexDirection:'column', gap:'0.6rem' }}>
              {[
                ['Submitted',     new Date(enquiry.createdAt).toLocaleDateString('en-IN')],
                ['Age',           `${enquiry.ageDays ?? 0} day${enquiry.ageDays !== 1 ? 's' : ''}`],
                ['First Viewed',  enquiry.firstViewedAt ? new Date(enquiry.firstViewedAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'}) : '—'],
                ['First Response',enquiry.firstResponseAt ? new Date(enquiry.firstResponseAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'}) : '—'],
                ['Closed At',     enquiry.closedAt ? new Date(enquiry.closedAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'}) : '—'],
              ].map(([label,val]) => (
                <div key={label} style={{ display:'flex', justifyContent:'space-between', fontSize:'0.82rem', paddingBottom:'0.5rem', borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                  <span style={{ color:'var(--smoke)' }}>{label}</span>
                  <span style={{ color: label==='Age' && enquiry.isOverdue ? 'var(--danger)' : 'var(--ash)', fontSize:'0.8rem', textAlign:'right', maxWidth:170 }}>{val}</span>
                </div>
              ))}
              {enquiry.isOverdue && <div className="alert warning" style={{ margin:0, padding:'0.5rem 0.8rem', fontSize:'0.78rem' }}>⚠️ Overdue — no response in {enquiry.ageDays} days</div>}
            </div>
          </div>

          {/* Escalation history */}
          {enquiry.escalations?.length > 0 && (
            <div className="card">
              <div className="card-header"><span className="card-title">🚨 Escalations</span></div>
              <div className="card-body" style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
                {enquiry.escalations.map(e => (
                  <div key={e._id} style={{ padding:'0.8rem', background:`rgba(${e.resolved?'34,197,94':'245,158,11'},0.06)`, border:`1px solid ${e.resolved?'rgba(34,197,94,0.2)':'rgba(245,158,11,0.25)'}`, borderRadius:4 }}>
                    <div style={{ fontSize:'0.82rem', color:'var(--ash)', marginBottom:4 }}>{e.reason}</div>
                    <div style={{ fontSize:'0.72rem', color:'var(--smoke)' }}>
                      By {e.escalatedByName} · {new Date(e.escalatedAt).toLocaleDateString('en-IN')}
                    </div>
                    {e.resolved && <div style={{ fontSize:'0.72rem', color:'var(--success)', marginTop:2 }}>✓ Resolved by {e.resolvedByName}</div>}
                    <div style={{ marginTop:4 }}>
                      <span className={`badge ${e.resolved?'badge-converted':'badge-urgent'}`}>{e.resolved?'✓ Resolved':'⚠ Pending'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
