import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';

const LEVEL_COLORS = { info:'badge-medium', warn:'badge-high', error:'badge-urgent' };
const LEVEL_ICONS  = { info:'ℹ️', warn:'⚠️', error:'❌' };

export default function Monitoring() {
  const { authFetch } = useAuth();
  const [logs, setLogs]     = useState([]);
  const [stats, setStats]   = useState(null);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ level:'', category:'', page:1 });
  const [pagination, setPagination] = useState({ total:0, pages:1 });
  const [clearing, setClearing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [alert, setAlert] = useState(null);

  const showAlert = (type, msg) => { setAlert({type,msg}); setTimeout(()=>setAlert(null),3500); };

  const loadHealth = useCallback(async () => {
    const { ok, data } = await authFetch('/api/health');
    if (ok) setHealth(data);
  }, [authFetch]);

  const loadStats = useCallback(async () => {
    const { ok, data } = await authFetch('/api/logs/stats');
    if (ok) setStats(data.data);
  }, [authFetch]);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filter.level)    params.set('level',    filter.level);
    if (filter.category) params.set('category', filter.category);
    params.set('page',  filter.page);
    params.set('limit', 50);
    const { ok, data } = await authFetch(`/api/logs?${params}`);
    if (ok) { setLogs(data.data); setPagination({ total:data.total, pages:data.pages }); }
    setLoading(false);
  }, [authFetch, filter]);

  const loadAll = useCallback(() => {
    Promise.all([loadHealth(), loadStats(), loadLogs()]);
  }, [loadHealth, loadStats, loadLogs]);

  useEffect(() => { loadAll(); }, [loadAll]);

  // Auto-refresh every 30s if enabled
  useEffect(() => {
    if (!autoRefresh) return;
    const t = setInterval(loadAll, 30000);
    return () => clearInterval(t);
  }, [autoRefresh, loadAll]);

  const clearLogs = async () => {
    if (!window.confirm('Clear all application logs? This cannot be undone.')) return;
    setClearing(true);
    const { ok } = await authFetch('/api/logs', { method:'DELETE' });
    if (ok) { showAlert('success', 'All logs cleared'); loadAll(); }
    else showAlert('error', 'Failed to clear logs');
    setClearing(false);
  };

  const setF = (key, val) => setFilter(f => ({...f, [key]: val, page:1}));

  const getStatCount = (arr, key, val) => arr?.find(s=>s._id===val)?.count || 0;

  const CATEGORIES = [...new Set(logs.map(l=>l.category))].filter(Boolean);

  return (
    <div>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem', flexWrap:'wrap', gap:'1rem' }}>
        <div>
          <div className="section-eyebrow">System</div>
          <h1 style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'2rem', fontWeight:700, textTransform:'uppercase', color:'var(--white)', margin:0 }}>
            Monitoring
          </h1>
        </div>
        <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap' }}>
          <label style={{ display:'flex', alignItems:'center', gap:'0.5rem', fontSize:'0.8rem', color:'var(--smoke)', cursor:'pointer', fontFamily:'Barlow Condensed,sans-serif', letterSpacing:'0.06em' }}>
            <input type="checkbox" checked={autoRefresh} onChange={e=>setAutoRefresh(e.target.checked)} />
            Auto-refresh (30s)
          </label>
          <button className="btn-sm ghost" onClick={loadAll}>↺ Refresh</button>
          <button className="btn-sm danger" onClick={clearLogs} disabled={clearing}>
            {clearing ? '...' : '🗑 Clear Logs'}
          </button>
        </div>
      </div>

      {alert && <div className={`alert ${alert.type}`}>{alert.msg}</div>}

      {/* Health Cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:'1rem', marginBottom:'1.5rem' }}>
        <div className={`stat-card ${health?.database==='connected'?'success':'danger'}`}>
          <div className="stat-card__value">{health?.database==='connected'?'✅':'❌'}</div>
          <div className="stat-card__label">MongoDB {health?.database||'checking...'}</div>
        </div>
        <div className="stat-card success">
          <div className="stat-card__value">✅</div>
          <div className="stat-card__label">Server {health?.server||'...'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__value">{health?.uptime||'—'}</div>
          <div className="stat-card__label">Uptime</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__value">{stats?.recent24h||0}</div>
          <div className="stat-card__label">Events (24h)</div>
        </div>
        <div className="stat-card danger">
          <div className="stat-card__value">{getStatCount(stats?.byLevel,'_id','error')}</div>
          <div className="stat-card__label">Total Errors</div>
        </div>
        <div className="stat-card warning">
          <div className="stat-card__value">{getStatCount(stats?.byLevel,'_id','warn')}</div>
          <div className="stat-card__label">Warnings</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__value">{stats?.total||0}</div>
          <div className="stat-card__label">Total Logs</div>
        </div>
      </div>

      {/* Memory usage */}
      {health?.memory && (
        <div className="card" style={{ marginBottom:'1.5rem' }}>
          <div className="card-header"><span className="card-title">💾 Memory Usage</span></div>
          <div className="card-body" style={{ display:'flex', gap:'2rem', flexWrap:'wrap' }}>
            {Object.entries(health.memory).map(([k,v])=>(
              <div key={k}>
                <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'0.65rem', letterSpacing:'0.14em', textTransform:'uppercase', color:'var(--smoke)', marginBottom:3 }}>{k}</div>
                <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'1.2rem', fontWeight:700, color:'var(--white)' }}>{(v/1024/1024).toFixed(1)} MB</div>
              </div>
            ))}
            <div>
              <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'0.65rem', letterSpacing:'0.14em', textTransform:'uppercase', color:'var(--smoke)', marginBottom:3 }}>Node Version</div>
              <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'1.2rem', fontWeight:700, color:'var(--white)' }}>{health.nodeVersion}</div>
            </div>
            <div>
              <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'0.65rem', letterSpacing:'0.14em', textTransform:'uppercase', color:'var(--smoke)', marginBottom:3 }}>Last Check</div>
              <div style={{ fontSize:'0.85rem', color:'var(--ash)' }}>{health.timestamp ? new Date(health.timestamp).toLocaleTimeString('en-IN') : '—'}</div>
            </div>
          </div>
        </div>
      )}

      {/* Log breakdown by category */}
      {stats?.byCategory?.length > 0 && (
        <div className="card" style={{ marginBottom:'1.5rem' }}>
          <div className="card-header"><span className="card-title">📊 Events by Category</span></div>
          <div className="card-body" style={{ display:'flex', gap:'1rem', flexWrap:'wrap' }}>
            {stats.byCategory.sort((a,b)=>b.count-a.count).map(c=>(
              <button key={c._id} onClick={()=>setF('category', filter.category===c._id?'':c._id)}
                style={{ background:filter.category===c._id?'rgba(41,169,225,0.15)':'rgba(255,255,255,0.04)', border:`1px solid ${filter.category===c._id?'rgba(41,169,225,0.4)':'rgba(255,255,255,0.08)'}`, borderRadius:6, padding:'0.75rem 1.2rem', cursor:'pointer', textAlign:'left' }}>
                <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'1.4rem', fontWeight:800, color:'var(--vke-blue)' }}>{c.count}</div>
                <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'0.68rem', letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--smoke)', marginTop:2 }}>{c._id}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Logs table */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Application Logs <span style={{color:'var(--smoke)',fontWeight:400,fontSize:'0.85rem'}}>({pagination.total})</span></span>
          <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap' }}>
            <select className="input" style={{ maxWidth:120, padding:'0.35rem 0.6rem', fontSize:'0.78rem' }}
              value={filter.level} onChange={e=>setF('level',e.target.value)}>
              <option value="">All Levels</option>
              <option value="info">Info</option>
              <option value="warn">Warning</option>
              <option value="error">Error</option>
            </select>
            <select className="input" style={{ maxWidth:140, padding:'0.35rem 0.6rem', fontSize:'0.78rem' }}
              value={filter.category} onChange={e=>setF('category',e.target.value)}>
              <option value="">All Categories</option>
              {['auth','enquiry','notification','system','general'].map(c=>(
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
        {loading ? (
          <div className="page-loading" style={{minHeight:200}}><div className="spinner"/></div>
        ) : logs.length === 0 ? (
          <div style={{ padding:'3rem', textAlign:'center', color:'var(--smoke)' }}>No logs found — system is clean 🎉</div>
        ) : (
          <>
            <div style={{ overflowX:'auto' }}>
              <table className="data-table">
                <thead>
                  <tr><th>Time</th><th>Level</th><th>Category</th><th>Message</th><th>Detail</th></tr>
                </thead>
                <tbody>
                  {logs.map(log => (
                    <tr key={log._id}>
                      <td style={{ fontSize:'0.75rem', whiteSpace:'nowrap', color:'var(--smoke)' }}>
                        {new Date(log.createdAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',hour12:false})}
                      </td>
                      <td>
                        <span className={`badge ${LEVEL_COLORS[log.level]||'badge-medium'}`}>
                          {LEVEL_ICONS[log.level]} {log.level}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'0.72rem', letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--smoke)' }}>
                          {log.category}
                        </span>
                      </td>
                      <td style={{ color: log.level==='error'?'#f87171':log.level==='warn'?'#fbbf24':'var(--ash)', maxWidth:300, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', fontSize:'0.85rem' }}>
                        {log.message}
                      </td>
                      <td>
                        {log.detail && (
                          <details style={{ cursor:'pointer' }}>
                            <summary style={{ fontSize:'0.72rem', color:'var(--smoke)', cursor:'pointer' }}>View</summary>
                            <pre style={{ fontSize:'0.68rem', color:'var(--smoke)', marginTop:'0.5rem', whiteSpace:'pre-wrap', wordBreak:'break-all', maxWidth:300, background:'rgba(0,0,0,0.3)', padding:'0.5rem', borderRadius:3 }}>
                              {JSON.stringify(log.detail, null, 2)}
                            </pre>
                          </details>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Pagination */}
            {pagination.pages > 1 && (
              <div style={{ padding:'1rem 1.5rem', borderTop:'1px solid rgba(255,255,255,0.06)', display:'flex', justifyContent:'center', gap:'0.5rem', flexWrap:'wrap' }}>
                {Array.from({length:pagination.pages},(_,i)=>i+1).map(p=>(
                  <button key={p} onClick={()=>setFilter(f=>({...f,page:p}))}
                    className="btn-sm"
                    style={{ background:p===filter.page?'var(--vke-blue)':'transparent', borderColor:p===filter.page?'var(--vke-blue)':'rgba(255,255,255,0.2)', color:'var(--white)' }}>
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
