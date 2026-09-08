import React, { useState, useRef, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Logo from '../../components/Logo';

export default function PortalLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const userMenuRef = useRef();

  const handleLogout = () => { logout(); navigate('/login'); };

  // Close user menu on outside click
  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const NAV = [
    { to: '/portal',           icon: '🏠', label: 'Dashboard',    end: true },
    { to: '/portal/enquiries', icon: '📋', label: 'My Enquiries' },
    { to: '/portal/profile',   icon: '👤', label: 'Profile'       },
  ];

  const avatarContent = user?.avatar
    ? <img src={user.avatar} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
    : <span style={{ fontFamily:'Barlow Condensed,sans-serif', fontWeight:700, fontSize:'0.85rem', color:'#fff' }}>{user?.name?.charAt(0).toUpperCase()}</span>;

  return (
    <div className="admin-layout">
      {/* ── Sidebar ─────────────────────────────────── */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div style={{ padding:'1.2rem 1.5rem', borderBottom:'1px solid rgba(41,169,225,0.1)', flexShrink:0 }}>
          <Logo size={34} textSize="0.95rem" />
          <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontSize:'0.58rem', letterSpacing:'0.2em', textTransform:'uppercase', color:'#29A9E1', marginTop:6 }}>
            My Portal
          </div>
        </div>

        <nav style={{ flex:1, paddingTop:'0.5rem', overflowY:'auto' }}>
          <div className="admin-nav-section">My Account</div>
          {NAV.map(n => (
            <NavLink key={n.to} to={n.to} end={n.end}
              className={({ isActive }) => `admin-nav-item${isActive ? ' active' : ''}`}
              onClick={() => setSidebarOpen(false)}>
              <span>{n.icon}</span> {n.label}
            </NavLink>
          ))}

          <div className="admin-nav-section">Quick Links</div>
          <Link to="/contact" className="admin-nav-item" onClick={() => setSidebarOpen(false)}>
            <span>📝</span> New Enquiry
          </Link>
          <Link to="/" className="admin-nav-item" onClick={() => setSidebarOpen(false)}>
            <span>🌐</span> Main Website
          </Link>
          <button onClick={handleLogout}
            className="admin-nav-item"
            style={{ width:'100%', background:'none', border:'none', cursor:'pointer', color:'#f87171', textAlign:'left' }}>
            <span>🚪</span> Logout
          </button>
        </nav>

        {/* User info strip */}
        <div style={{ padding:'0.9rem 1.2rem', borderTop:'1px solid rgba(255,255,255,0.06)', flexShrink:0 }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.6rem' }}>
            <div style={{ width:30, height:30, borderRadius:'50%', overflow:'hidden', background:'var(--vke-blue)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              {avatarContent}
            </div>
            <div style={{ minWidth:0 }}>
              <div style={{ color:'#fff', fontWeight:600, fontSize:'0.82rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user?.name}</div>
              <div style={{ color:'var(--smoke)', fontSize:'0.68rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user?.email || user?.phone}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main content ────────────────────────────── */}
      <div className="admin-main">
        {/* Topbar */}
        <div className="admin-topbar">
          {/* Hamburger — toggles sidebar */}
          <button
            onClick={() => setSidebarOpen(o => !o)}
            aria-label="Toggle sidebar"
            style={{ background:'none', border:'none', color:'var(--white)', cursor:'pointer', padding:8, display:'flex', flexDirection:'column', gap:5, flexShrink:0 }}>
            <span style={{ display:'block', width:22, height:2, background:'currentColor', borderRadius:1 }}/>
            <span style={{ display:'block', width:22, height:2, background:'currentColor', borderRadius:1 }}/>
            <span style={{ display:'block', width:22, height:2, background:'currentColor', borderRadius:1 }}/>
          </button>

          <div style={{ fontFamily:'Barlow Condensed,sans-serif', fontWeight:700, fontSize:'1rem', textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--white)' }}>
            My Portal
          </div>

          {/* Right side: New Enquiry + User dropdown */}
          <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
            <Link to="/contact" className="btn-sm primary" style={{ display:'none' }}>+ New Enquiry</Link>

            {/* User avatar dropdown */}
            <div ref={userMenuRef} style={{ position:'relative' }}>
              <button
                onClick={() => setUserMenu(m => !m)}
                style={{ width:36, height:36, borderRadius:'50%', overflow:'hidden', background:'var(--vke-blue)', border:'2px solid rgba(41,169,225,0.4)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', padding:0 }}>
                {avatarContent}
              </button>

              {userMenu && (
                <div style={{ position:'absolute', top:'calc(100% + 10px)', right:0, background:'var(--steel-mid)', border:'1px solid rgba(41,169,225,0.2)', borderRadius:8, minWidth:200, zIndex:200, overflow:'hidden', boxShadow:'0 8px 30px rgba(0,0,0,0.5)' }}>
                  {/* User info header */}
                  <div style={{ padding:'0.9rem 1rem', borderBottom:'1px solid rgba(255,255,255,0.07)', background:'rgba(255,255,255,0.02)' }}>
                    <div style={{ color:'var(--white)', fontWeight:700, fontSize:'0.88rem' }}>{user?.name}</div>
                    <div style={{ color:'var(--smoke)', fontSize:'0.72rem', marginTop:2 }}>{user?.email || user?.phone}</div>
                  </div>

                  {[
                    { to:'/portal',           icon:'🏠', label:'Dashboard' },
                    { to:'/portal/enquiries', icon:'📋', label:'My Enquiries' },
                    { to:'/portal/profile',   icon:'👤', label:'Profile' },
                    { to:'/contact',          icon:'📝', label:'New Enquiry' },
                  ].map(item => (
                    <Link key={item.to} to={item.to} onClick={() => setUserMenu(false)}
                      style={{ display:'flex', alignItems:'center', gap:'0.6rem', padding:'0.65rem 1rem', color:'var(--ash)', textDecoration:'none', fontSize:'0.82rem', fontFamily:'Barlow Condensed,sans-serif', letterSpacing:'0.06em', borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                      <span>{item.icon}</span> {item.label}
                    </Link>
                  ))}

                  <button onClick={handleLogout}
                    style={{ display:'flex', alignItems:'center', gap:'0.6rem', width:'100%', padding:'0.65rem 1rem', color:'#f87171', background:'none', border:'none', fontSize:'0.82rem', fontFamily:'Barlow Condensed,sans-serif', letterSpacing:'0.06em', cursor:'pointer' }}>
                    <span>🚪</span> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Page content */}
        <div className="admin-content">
          <Outlet />
        </div>
      </div>

      {/* Mobile overlay — closes sidebar when tapping outside */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.55)', zIndex:99, cursor:'pointer' }} />
      )}
    </div>
  );
}
