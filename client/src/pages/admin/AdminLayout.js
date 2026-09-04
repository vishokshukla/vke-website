import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { section: 'Main' },
  { to: '/admin',                    icon: '📊', label: 'Dashboard',         end: true },
  { to: '/admin/enquiries',          icon: '📋', label: 'Enquiries' },
  { section: 'Content' },
  { to: '/admin/projects',           icon: '🏗️',  label: 'Projects' },
  { to: '/admin/featured-projects',  icon: '⭐',  label: 'Featured (Home)' },
  { to: '/admin/services',           icon: '🛡️',  label: 'Services' },
  { to: '/admin/staff',              icon: '👥',  label: 'Staff Details' },
  { section: 'System' },
  { to: '/admin/users',              icon: '🔑',  label: 'Users' },
  { to: '/admin/settings',           icon: '⚙️',  label: 'Settings' },
  { to: '/admin/monitoring',         icon: '🖥️',  label: 'Monitoring' },
  { to: '/admin/company-profile',    icon: '📄',  label: 'Company Profile PDF' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="admin-layout">
      {/* ── Sidebar ────────────────────────────────────── */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* Logo */}
        <div style={{ padding:'1.2rem 1.5rem', borderBottom:'1px solid rgba(41,169,225,0.1)', flexShrink:0 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <svg width="34" height="34" viewBox="0 0 100 100" fill="none">
              <path d="M50 8 A44 44 0 1 1 49.9 8" stroke="#29A9E1" strokeWidth="9" strokeLinecap="round" fill="none" strokeDasharray="220 30"/>
              <path d="M30 14 A 26 26 0 0 1 70 14" stroke="#29A9E1" strokeWidth="9" strokeLinecap="round" fill="none"/>
              <path d="M22 28 L50 72 L78 28" stroke="#29A9E1" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
            </svg>
            <div>
              <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontWeight:800, fontSize:'0.95rem', color:'#fff', textTransform:'uppercase', letterSpacing:'0.05em' }}>
                V K <span style={{color:'#29A9E1'}}>Engineering</span>
              </div>
              <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'0.58rem', letterSpacing:'0.2em', textTransform:'uppercase', color:'#29A9E1', marginTop:2 }}>
                Admin Portal
              </div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, paddingTop:'0.4rem', overflowY:'auto' }}>
          {NAV.map((item, i) => {
            if (item.section) {
              return <div key={i} className="admin-nav-section">{item.section}</div>;
            }
            return (
              <NavLink key={item.to} to={item.to} end={item.end}
                className={({ isActive }) => `admin-nav-item${isActive ? ' active' : ''}`}
                onClick={() => setSidebarOpen(false)}>
                <span style={{ fontSize:'0.95rem' }}>{item.icon}</span>
                {item.label}
              </NavLink>
            );
          })}

          <div className="admin-nav-section">Quick Links</div>
          <a href="/" target="_blank" rel="noreferrer" className="admin-nav-item">
            <span>🌐</span> View Website
          </a>
          <a href="/portal" className="admin-nav-item" onClick={() => setSidebarOpen(false)}>
            <span>👤</span> User Portal
          </a>
          <button onClick={handleLogout} className="admin-nav-item"
            style={{ width:'100%', background:'none', border:'none', cursor:'pointer', color:'inherit', textAlign:'left' }}>
            <span>🚪</span> Logout
          </button>
        </nav>

        {/* User info */}
        <div style={{ padding:'0.9rem 1.2rem', borderTop:'1px solid rgba(255,255,255,0.06)', flexShrink:0 }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.6rem' }}>
            <div style={{ width:30, height:30, borderRadius:'50%', overflow:'hidden', background:'var(--vke-blue)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              {user?.avatar
                ? <img src={user.avatar} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                : <span style={{ fontFamily:'Barlow Condensed,sans-serif', fontWeight:700, fontSize:'0.8rem', color:'#fff' }}>{user?.name?.charAt(0).toUpperCase()}</span>
              }
            </div>
            <div style={{ minWidth:0 }}>
              <div style={{ color:'#fff', fontWeight:600, fontSize:'0.82rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user?.name}</div>
              <div style={{ color:'var(--smoke)', fontSize:'0.68rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user?.email || user?.phone}</div>
            </div>
            <span className="badge badge-urgent" style={{ flexShrink:0 }}>Admin</span>
          </div>
        </div>
      </aside>

      {/* ── Main content ───────────────────────────────── */}
      <div className="admin-main">
        {/* Topbar */}
        <div className="admin-topbar">
          <button onClick={() => setSidebarOpen(o => !o)}
            style={{ background:'none', border:'none', color:'var(--white)', cursor:'pointer', display:'flex', flexDirection:'column', gap:4, padding:8 }}>
            <span style={{ display:'block', width:20, height:2, background:'currentColor' }}/>
            <span style={{ display:'block', width:20, height:2, background:'currentColor' }}/>
            <span style={{ display:'block', width:20, height:2, background:'currentColor' }}/>
          </button>
          <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontWeight:700, fontSize:'1rem', textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--white)' }}>
            Admin Dashboard
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:'0.6rem' }}>
            <a href="/admin/monitoring" style={{ fontSize:'0.75rem', color:'var(--smoke)', textDecoration:'none', fontFamily:'Barlow Condensed,sans-serif', letterSpacing:'0.06em' }}>🖥️ Monitoring</a>
            <div style={{ width:32, height:32, borderRadius:'50%', overflow:'hidden', background:'var(--vke-blue)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              {user?.avatar
                ? <img src={user.avatar} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                : <span style={{ fontFamily:'Barlow Condensed,sans-serif', fontWeight:700, fontSize:'0.85rem', color:'#fff' }}>{user?.name?.charAt(0).toUpperCase()}</span>
              }
            </div>
          </div>
        </div>

        {/* Page content */}
        <div className="admin-content">
          <Outlet />
        </div>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)}
          style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:99 }} />
      )}
    </div>
  );
}
