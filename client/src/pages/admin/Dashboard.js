import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const STATUS_MAP = { new:'badge-new', viewed:'badge-viewed', in_progress:'badge-progress', quoted:'badge-quoted', converted:'badge-converted', closed:'badge-closed', spam:'badge-spam' };
const PRIORITY_MAP = { urgent:'badge-urgent', high:'badge-high', medium:'badge-medium', low:'badge-low' };

export default function AdminDashboard() {
  const { authFetch } = useAuth();
  const [stats, setStats]       = useState(null);
  const [recent, setRecent]     = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    const load = async () => {
      const [sRes, eRes] = await Promise.all([
        authFetch('/api/enquiries/stats'),
        authFetch('/api/enquiries?limit=8&page=1'),
      ]);
      if (sRes.ok) setStats(sRes.data.data);
      if (eRes.ok) setRecent(eRes.data.data);
      setLoading(false);
    };
    load();
  }, [authFetch]);

  if (loading) return <div className="page-loading"><div className="spinner" /><p>Loading dashboard...</p></div>;

  const getCount = (key, val) => stats?.[key]?.find(s => s._id === val)?.count || 0;

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <div className="section-eyebrow">Overview</div>
        <h1 style={{ fontFamily: 'Barlow Condensed, sans-serif', fontSize: '2rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--white)' }}>Dashboard</h1>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-card__value">{stats?.total || 0}</div>
          <div className="stat-card__label">Total Enquiries</div>
        </div>
        <div className="stat-card danger">
          <div className="stat-card__value">{getCount('byStatus', 'new')}</div>
          <div className="stat-card__label">New / Unread</div>
        </div>
        <div className="stat-card warning">
          <div className="stat-card__value">{getCount('byStatus', 'in_progress')}</div>
          <div className="stat-card__label">In Progress</div>
        </div>
        <div className="stat-card success">
          <div className="stat-card__value">{getCount('byStatus', 'converted')}</div>
          <div className="stat-card__label">Converted</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__value">{stats?.recentToday || 0}</div>
          <div className="stat-card__label">Today</div>
        </div>
        <div className="stat-card danger">
          <div className="stat-card__value">{getCount('byPriority', 'urgent')}</div>
          <div className="stat-card__label">Urgent Priority</div>
        </div>
      </div>

      {/* Recent Enquiries */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Recent Enquiries</span>
          <Link to="/admin/enquiries" className="btn-sm ghost">View All →</Link>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th><th>Phone</th><th>Service</th><th>Location</th>
                <th>Status</th><th>Priority</th><th>Date</th><th></th>
              </tr>
            </thead>
            <tbody>
              {recent.map(e => (
                <tr key={e._id}>
                  <td style={{ color: 'var(--white)', fontWeight: 600 }}>{e.name}</td>
                  <td><a href={`tel:+91${e.phone}`} style={{ color: 'var(--vke-blue)', textDecoration: 'none' }}>+91 {e.phone}</a></td>
                  <td style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.service}</td>
                  <td>{e.location}</td>
                  <td><span className={`badge ${STATUS_MAP[e.status]}`}>{e.status.replace('_',' ')}</span></td>
                  <td><span className={`badge ${PRIORITY_MAP[e.priority]}`}>{e.priority}</span></td>
                  <td style={{ whiteSpace: 'nowrap' }}>{new Date(e.createdAt).toLocaleDateString('en-IN')}</td>
                  <td><Link to={`/admin/enquiries/${e._id}`} className="btn-sm primary">View</Link></td>
                </tr>
              ))}
              {recent.length === 0 && (
                <tr><td colSpan={8} style={{ textAlign:'center', padding:'3rem', color:'var(--smoke)' }}>No enquiries yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
