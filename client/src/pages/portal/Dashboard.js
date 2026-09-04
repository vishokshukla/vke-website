import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const STATUS_MAP = { new:'badge-new', viewed:'badge-viewed', in_progress:'badge-progress', quoted:'badge-quoted', converted:'badge-converted', closed:'badge-closed' };

export default function PortalDashboard() {
  const { user, authFetch } = useAuth();
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authFetch('/api/enquiries/my').then(({ ok, data }) => {
      if (ok) setEnquiries(data.data);
      setLoading(false);
    });
  }, [authFetch]);

  const counts = {
    total:      enquiries.length,
    active:     enquiries.filter(e=>['new','viewed','in_progress','quoted'].includes(e.status)).length,
    escalated:  enquiries.filter(e=>e.escalations?.some(es=>!es.resolved)).length,
    resolved:   enquiries.filter(e=>['converted','closed'].includes(e.status)).length,
  };

  const recent = enquiries.slice(0, 5);

  return (
    <div>
      <div style={{ marginBottom:'1.5rem' }}>
        <div className="section-eyebrow">Welcome back</div>
        <h1 style={{ fontFamily:'Barlow Condensed, sans-serif', fontSize:'2rem', fontWeight:700, textTransform:'uppercase', color:'var(--white)', margin:0 }}>
          Hello, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color:'var(--smoke)', marginTop:'0.3rem', fontStyle:'italic' }}>Track and manage your fire safety enquiries here.</p>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(160px, 1fr))', gap:'1rem', marginBottom:'2rem' }}>
        {[
          { label:'Total Enquiries', value:counts.total,    color:'default' },
          { label:'Active',          value:counts.active,   color:'default' },
          { label:'Pending Escalations', value:counts.escalated, color:'danger' },
          { label:'Resolved',        value:counts.resolved, color:'success' },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.color!=='default'?s.color:''}`}>
            <div className="stat-card__value">{s.value}</div>
            <div className="stat-card__label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Recent */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Recent Enquiries</span>
          <Link to="/portal/enquiries" className="btn-sm ghost">View All →</Link>
        </div>
        {loading ? (
          <div className="page-loading" style={{minHeight:150}}><div className="spinner"/></div>
        ) : recent.length === 0 ? (
          <div className="card-body" style={{ textAlign:'center', padding:'3rem' }}>
            <div style={{ fontSize:'2.5rem', marginBottom:'0.75rem' }}>📋</div>
            <p style={{ color:'var(--smoke)', marginBottom:'1rem' }}>No enquiries yet</p>
            <Link to="/contact" className="btn-primary" style={{clipPath:'none',borderRadius:4}}>Submit Your First Enquiry</Link>
          </div>
        ) : (
          <div style={{ overflowX:'auto' }}>
            <table className="data-table">
              <thead><tr><th>Service</th><th>Location</th><th>Status</th><th>Date</th><th></th></tr></thead>
              <tbody>
                {recent.map(e => (
                  <tr key={e._id}>
                    <td style={{ color:'var(--white)', fontWeight:600 }}>{e.service}</td>
                    <td>{e.location}</td>
                    <td><span className={`badge ${STATUS_MAP[e.status]}`}>{e.status.replace('_',' ')}</span></td>
                    <td style={{ fontSize:'0.8rem', whiteSpace:'nowrap' }}>{new Date(e.createdAt).toLocaleDateString('en-IN')}</td>
                    <td><Link to="/portal/enquiries" className="btn-sm ghost">Details</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Info box */}
      <div className="alert info" style={{ marginTop:'1.5rem' }}>
        <span>ℹ️</span>
        <span>If your enquiry has no response for 48+ hours, you can escalate it from <Link to="/portal/enquiries" style={{color:'inherit',fontWeight:600}}>My Enquiries</Link> and our team will be notified urgently.</span>
      </div>
    </div>
  );
}
