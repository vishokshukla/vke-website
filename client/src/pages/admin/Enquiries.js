import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const STATUS_MAP = { new:'badge-new', viewed:'badge-viewed', in_progress:'badge-progress', quoted:'badge-quoted', converted:'badge-converted', closed:'badge-closed', spam:'badge-spam' };
const PRIORITY_MAP = { urgent:'badge-urgent', high:'badge-high', medium:'badge-medium', low:'badge-low' };
const STATUSES = ['','new','viewed','in_progress','quoted','converted','closed','spam'];
const PRIORITIES = ['','urgent','high','medium','low'];

export default function AdminEnquiries() {
  const { authFetch } = useAuth();
  const [enquiries, setEnquiries] = useState([]);
  const [pagination, setPagination] = useState({ page:1, pages:1, total:0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status:'', priority:'', search:'', page:1 });

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.status)   params.set('status',   filters.status);
    if (filters.priority) params.set('priority', filters.priority);
    if (filters.search)   params.set('search',   filters.search);
    params.set('page', filters.page);
    params.set('limit', 15);
    const { ok, data } = await authFetch(`/api/enquiries?${params}`);
    if (ok) { setEnquiries(data.data); setPagination(data.pagination); }
    setLoading(false);
  }, [authFetch, filters]);

  useEffect(() => { load(); }, [load]);

  const setFilter = (key, value) => setFilters(f => ({ ...f, [key]: value, page: 1 }));

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem', flexWrap:'wrap', gap:'1rem' }}>
        <div>
          <div className="section-eyebrow">Manage</div>
          <h1 style={{ fontFamily:'Barlow Condensed, sans-serif', fontSize:'2rem', fontWeight:700, textTransform:'uppercase', color:'var(--white)' }}>
            Enquiries <span style={{color:'var(--smoke)',fontSize:'1.2rem'}}>({pagination.total})</span>
          </h1>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap', marginBottom:'1.5rem' }}>
        <input className="input" style={{ maxWidth:260 }} placeholder="🔍 Search name, phone, email..." value={filters.search}
          onChange={e => setFilter('search', e.target.value)} />
        <select className="input" style={{ maxWidth:160 }} value={filters.status} onChange={e => setFilter('status', e.target.value)}>
          {STATUSES.map(s => <option key={s} value={s}>{s ? s.replace('_',' ') : 'All Status'}</option>)}
        </select>
        <select className="input" style={{ maxWidth:160 }} value={filters.priority} onChange={e => setFilter('priority', e.target.value)}>
          {PRIORITIES.map(p => <option key={p} value={p}>{p || 'All Priority'}</option>)}
        </select>
        <button className="btn-sm ghost" onClick={load}>↺ Refresh</button>
      </div>

      <div className="card">
        {loading ? (
          <div className="page-loading" style={{ minHeight:200 }}><div className="spinner" /></div>
        ) : (
          <div style={{ overflowX:'auto' }}>
            <table className="data-table">
              <thead>
                <tr><th>#</th><th>Name</th><th>Phone</th><th>Service</th><th>Location</th><th>Status</th><th>Priority</th><th>Date</th><th>Action</th></tr>
              </thead>
              <tbody>
                {enquiries.map((e, i) => (
                  <tr key={e._id}>
                    <td style={{ color:'var(--vke-blue)', fontFamily:'Barlow Condensed, sans-serif', fontWeight:700 }}>{(filters.page-1)*15+i+1}</td>
                    <td>
                      <div style={{ color:'var(--white)', fontWeight:600 }}>{e.name}</div>
                      {e.company && <div style={{ fontSize:'0.75rem', color:'var(--smoke)' }}>{e.company}</div>}
                      {e.escalations?.some(es=>!es.resolved) && <span className="badge badge-urgent" style={{marginTop:3}}>🚨 Escalated</span>}
                    </td>
                    <td><a href={`tel:+91${e.phone}`} style={{color:'var(--vke-blue)',textDecoration:'none'}}>+91 {e.phone}</a></td>
                    <td style={{ maxWidth:180, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{e.service}</td>
                    <td>{e.location}</td>
                    <td><span className={`badge ${STATUS_MAP[e.status]}`}>{e.status.replace('_',' ')}</span></td>
                    <td><span className={`badge ${PRIORITY_MAP[e.priority]}`}>{e.priority}</span></td>
                    <td style={{ whiteSpace:'nowrap', fontSize:'0.8rem' }}>{new Date(e.createdAt).toLocaleDateString('en-IN')}</td>
                    <td><Link to={`/admin/enquiries/${e._id}`} className="btn-sm primary">Open</Link></td>
                  </tr>
                ))}
                {enquiries.length === 0 && (
                  <tr><td colSpan={9} style={{textAlign:'center',padding:'3rem',color:'var(--smoke)'}}>No enquiries found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div style={{ padding:'1rem 1.5rem', borderTop:'1px solid rgba(255,255,255,0.06)', display:'flex', justifyContent:'center', gap:'0.5rem' }}>
            {Array.from({length:pagination.pages}, (_, i) => i+1).map(p => (
              <button key={p} onClick={() => setFilters(f=>({...f,page:p}))}
                className="btn-sm" style={{ background:p===filters.page?'var(--vke-blue)':'transparent', borderColor:p===filters.page?'var(--vke-blue)':'rgba(255,255,255,0.2)', color:'var(--white)' }}>
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
