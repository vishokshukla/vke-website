import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const STATUS_MAP = { new:'badge-new', viewed:'badge-viewed', in_progress:'badge-progress', quoted:'badge-quoted', converted:'badge-converted', closed:'badge-closed' };
const STATUS_LABELS = { new:'Submitted', viewed:'Seen by Team', in_progress:'In Progress', quoted:'Quoted', converted:'Converted', closed:'Closed' };

export default function PortalEnquiries() {
  const { authFetch } = useAuth();
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [selected, setSelected]   = useState(null);
  const [escalModal, setEscalModal]   = useState(null);
  const [escalReason, setEscalReason] = useState('');
  const [escalError, setEscalError]   = useState('');
  const [escalating, setEscalating]   = useState(false);
  const [alert, setAlert] = useState(null);

  const showAlert = (type, msg) => { setAlert({type,msg}); setTimeout(()=>setAlert(null), 4000); };

  const load = useCallback(async () => {
    setLoading(true);
    const { ok, data } = await authFetch('/api/enquiries/my');
    if (ok) setEnquiries(data.data);
    setLoading(false);
  }, [authFetch]);

  useEffect(() => { load(); }, [load]);

  const openEscalate = (e) => { setEscalModal(e); setEscalReason(''); setEscalError(''); };

  const submitEscalation = async () => {
    if (escalReason.trim().length < 10) { setEscalError('Please provide a detailed reason (at least 10 characters)'); return; }
    setEscalating(true);
    const { ok, data } = await authFetch(`/api/enquiries/${escalModal._id}/escalate`, { method:'POST', body:JSON.stringify({ reason: escalReason }) });
    if (ok) { showAlert('success', 'Escalation raised — our team will contact you urgently'); setEscalModal(null); load(); }
    else setEscalError(data.message || 'Failed to escalate. Please try again.');
    setEscalating(false);
  };

  const canEscalate = (e) => {
    if (['converted','closed','spam'].includes(e.status)) return false;
    const pending = e.escalations?.find(es => !es.resolved);
    if (pending) return false;
    const ageDays = (Date.now() - new Date(e.createdAt)) / (1000*60*60*24);
    return ageDays >= 1; // can escalate after 1 day of no action
  };

  if (loading) return <div className="page-loading"><div className="spinner"/><p>Loading enquiries...</p></div>;

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem', flexWrap:'wrap', gap:'1rem' }}>
        <div>
          <div className="section-eyebrow">My Account</div>
          <h1 style={{ fontFamily:'Barlow Condensed, sans-serif', fontSize:'2rem', fontWeight:700, textTransform:'uppercase', color:'var(--white)', margin:0 }}>
            My Enquiries <span style={{color:'var(--smoke)',fontSize:'1.2rem'}}>({enquiries.length})</span>
          </h1>
        </div>
        <Link to="/contact" className="btn-primary" style={{clipPath:'none',borderRadius:4}}>+ New Enquiry</Link>
      </div>

      {alert && <div className={`alert ${alert.type}`}>{alert.msg}</div>}

      {enquiries.length === 0 ? (
        <div className="card" style={{ textAlign:'center', padding:'4rem 2rem' }}>
          <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>📋</div>
          <h3 style={{ fontFamily:'Barlow Condensed, sans-serif', color:'var(--white)', textTransform:'uppercase', marginBottom:'0.5rem' }}>No Enquiries Yet</h3>
          <p style={{ color:'var(--smoke)', marginBottom:'1.5rem' }}>Submit your first fire safety enquiry and track it here</p>
          <Link to="/contact" className="btn-primary" style={{clipPath:'none',borderRadius:4}}>Submit Enquiry</Link>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          {enquiries.map(e => {
            const pendingEscal = e.escalations?.find(es=>!es.resolved);
            const ageDays = Math.floor((Date.now()-new Date(e.createdAt))/(1000*60*60*24));
            const isOverdue = ['new','viewed'].includes(e.status) && ageDays >= 2;

            return (
              <div key={e._id} className="card" style={{ borderLeft:`3px solid ${isOverdue?'var(--danger)':pendingEscal?'var(--warning)':'var(--vke-blue)'}` }}>
                <div className="card-header" style={{ cursor:'pointer' }} onClick={()=>setSelected(selected===e._id?null:e._id)}>
                  <div style={{ flex:1 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', flexWrap:'wrap' }}>
                      <span style={{ fontFamily:'Barlow Condensed, sans-serif', fontWeight:700, fontSize:'1rem', color:'var(--white)', textTransform:'uppercase' }}>{e.service}</span>
                      <span className={`badge ${STATUS_MAP[e.status]}`}>{STATUS_LABELS[e.status] || e.status}</span>
                      {pendingEscal && <span className="badge badge-urgent">🚨 Escalated</span>}
                      {isOverdue && <span className="badge badge-spam">⚠️ Overdue</span>}
                    </div>
                    <div style={{ color:'var(--smoke)', fontSize:'0.82rem', marginTop:'0.25rem' }}>
                      📍 {e.location} &nbsp;·&nbsp; {new Date(e.createdAt).toLocaleDateString('en-IN')}
                      {ageDays > 0 && ` · ${ageDays} day${ageDays>1?'s':''} ago`}
                    </div>
                  </div>
                  <span style={{ color:'var(--smoke)', fontSize:'1.2rem' }}>{selected===e._id?'▲':'▼'}</span>
                </div>

                {selected === e._id && (
                  <div className="card-body" style={{ borderTop:'1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem', marginBottom:'1rem' }}>
                      {[
                        ['Building Type', e.buildingType||'—'],
                        ['Submitted', new Date(e.createdAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})],
                      ].map(([l,v])=>(
                        <div key={l}>
                          <div style={{ fontFamily:'Barlow Condensed, sans-serif', fontSize:'0.65rem', letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--smoke)', marginBottom:3 }}>{l}</div>
                          <div style={{ color:'var(--ash)', fontSize:'0.88rem' }}>{v}</div>
                        </div>
                      ))}
                    </div>
                    {e.message && (
                      <div style={{ padding:'0.9rem', background:'rgba(255,255,255,0.03)', borderRadius:4, marginBottom:'1rem' }}>
                        <div style={{ fontFamily:'Barlow Condensed, sans-serif', fontSize:'0.65rem', letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--smoke)', marginBottom:4 }}>Your Message</div>
                        <div style={{ color:'var(--ash)', fontSize:'0.9rem', fontStyle:'italic' }}>{e.message}</div>
                      </div>
                    )}

                    {/* Progress tracker */}
                    <div style={{ marginBottom:'1rem' }}>
                      <div style={{ fontFamily:'Barlow Condensed, sans-serif', fontSize:'0.65rem', letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--smoke)', marginBottom:'0.75rem' }}>Enquiry Progress</div>
                      <div style={{ display:'flex', gap:'0.4rem', flexWrap:'wrap' }}>
                        {[['new','📥 Submitted'],['viewed','👁️ Reviewed'],['in_progress','🔧 In Progress'],['quoted','💰 Quoted'],['converted','✅ Won']].map(([s,l],i)=>{
                          const stages = ['new','viewed','in_progress','quoted','converted'];
                          const currentIdx = stages.indexOf(e.status);
                          const stageIdx = stages.indexOf(s);
                          const done = currentIdx >= stageIdx && !['closed','spam'].includes(e.status);
                          return (
                            <div key={s} style={{ display:'flex', alignItems:'center', gap:'0.4rem' }}>
                              <div style={{ padding:'0.3rem 0.7rem', borderRadius:3, fontSize:'0.72rem', fontFamily:'Barlow Condensed, sans-serif', fontWeight:600,
                                background:done?'rgba(34,197,94,0.15)':'rgba(255,255,255,0.05)',
                                border:`1px solid ${done?'rgba(34,197,94,0.35)':'rgba(255,255,255,0.1)'}`,
                                color:done?'#4ade80':'var(--smoke)' }}>{l}</div>
                              {i<4&&<span style={{color:'rgba(255,255,255,0.2)',fontSize:'0.7rem'}}>→</span>}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Escalation history */}
                    {e.escalations?.length > 0 && (
                      <div style={{ marginBottom:'1rem' }}>
                        <div style={{ fontFamily:'Barlow Condensed, sans-serif', fontSize:'0.65rem', letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--smoke)', marginBottom:'0.5rem' }}>Escalation History</div>
                        {e.escalations.map(es=>(
                          <div key={es._id} style={{ padding:'0.7rem', background:`rgba(${es.resolved?'34,197,94':'245,158,11'},0.07)`, borderRadius:4, marginBottom:'0.4rem', fontSize:'0.82rem' }}>
                            <span style={{color:'var(--ash)'}}>{es.reason}</span>
                            <span style={{marginLeft:'0.5rem',color:'var(--smoke)',fontSize:'0.72rem'}}> · {new Date(es.escalatedAt).toLocaleDateString('en-IN')} · {es.resolved?'✅ Resolved':'⏳ Pending'}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Actions */}
                    <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap', paddingTop:'0.75rem', borderTop:'1px solid rgba(255,255,255,0.05)' }}>
                      {canEscalate(e) && (
                        <button className="btn-sm danger" onClick={()=>openEscalate(e)}>
                          🚨 Escalate — No Response Yet
                        </button>
                      )}
                      {pendingEscal && (
                        <div className="alert warning" style={{ margin:0, padding:'0.4rem 0.8rem', fontSize:'0.78rem' }}>
                          Escalation raised — our team has been notified urgently
                        </div>
                      )}
                      {isOverdue && !pendingEscal && !canEscalate(e) && (
                        <div className="alert warning" style={{ margin:0, padding:'0.4rem 0.8rem', fontSize:'0.78rem' }}>
                          This enquiry is overdue. Please escalate if needed.
                        </div>
                      )}
                      <a href="tel:+918299138247" className="btn-sm ghost">📞 Call Us</a>
                      <a href="https://wa.me/919839452401" target="_blank" rel="noreferrer" className="btn-sm ghost">💬 WhatsApp</a>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Escalation Modal */}
      {escalModal && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setEscalModal(null)}>
          <div className="modal">
            <div className="modal-header">
              <h3>🚨 Raise Escalation</h3>
              <button className="modal-close" onClick={()=>setEscalModal(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="alert warning" style={{ marginBottom:'1rem' }}>
                <span>⚠️</span>
                <span>An escalation notifies our team <strong>immediately</strong> via email, SMS and WhatsApp. Use this when there has been no response for 48+ hours.</span>
              </div>
              <div className="form-field">
                <label>Enquiry</label>
                <div style={{ color:'var(--ash)', fontSize:'0.9rem', padding:'0.5rem 0' }}>{escalModal.service} — {escalModal.location}</div>
              </div>
              <div className="form-field">
                <label>Reason for Escalation <span className="req">*</span></label>
                <textarea className={`input ${escalError?'error':''}`} rows={4}
                  placeholder="Describe why you are escalating — e.g. No response for 3 days, urgent project deadline, etc."
                  value={escalReason} onChange={e=>{setEscalReason(e.target.value);setEscalError('');}} />
                {escalError && <div className="input-error">{escalError}</div>}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-sm ghost" onClick={()=>setEscalModal(null)}>Cancel</button>
              <button className="btn-sm danger" onClick={submitEscalation} disabled={escalating}>
                {escalating ? 'Submitting...' : '🚨 Raise Escalation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
