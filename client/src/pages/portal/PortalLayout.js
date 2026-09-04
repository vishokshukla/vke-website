import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function PortalLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="admin-layout">
      <aside className={`admin-sidebar ${open ? 'open' : ''}`}>
        <div style={{ padding:'1.5rem', borderBottom:'1px solid rgba(41,169,225,0.1)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <svg width="32" height="32" viewBox="0 0 100 100" fill="none">
              <path d="M50 8 A44 44 0 1 1 49.9 8" stroke="#29A9E1" strokeWidth="9" strokeLinecap="round" fill="none" strokeDasharray="220 30"/>
              <path d="M30 14 A 26 26 0 0 1 70 14" stroke="#29A9E1" strokeWidth="9" strokeLinecap="round" fill="none"/>
              <path d="M22 28 L50 72 L78 28" stroke="#29A9E1" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
            </svg>
            <div>
              <div style={{ fontFamily:'Barlow Condensed, sans-serif', fontWeight:800, fontSize:'0.95rem', color:'#fff', textTransform:'uppercase' }}>
                V K <span style={{color:'#29A9E1'}}>ENGINEERING</span>
              </div>
              <div style={{ fontFamily:'Barlow Condensed, sans-serif', fontSize:'0.58rem', letterSpacing:'0.2em', textTransform:'uppercase', color:'#29A9E1', marginTop:2 }}>
                My Portal
              </div>
            </div>
          </div>
        </div>

        <nav style={{ flex:1, paddingTop:'0.5rem' }}>
          <div className="admin-nav-section">My Account</div>
          {[
            { to:'/portal',            icon:'🏠', label:'Dashboard',    end:true },
            { to:'/portal/enquiries',  icon:'📋', label:'My Enquiries' },
            { to:'/portal/profile',    icon:'👤', label:'Profile'       },
          ].map(n => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({isActive})=>`admin-nav-item${isActive?' active':''}`} onClick={()=>setOpen(false)}>
              <span>{n.icon}</span> {n.label}
            </NavLink>
          ))}
          <div className="admin-nav-section">Quick Links</div>
          <Link to="/contact" className="admin-nav-item" onClick={()=>setOpen(false)}>
            <span>📝</span> New Enquiry
          </Link>
          <Link to="/" className="admin-nav-item">
            <span>🌐</span> Main Website
          </Link>
          <button onClick={handleLogout} className="admin-nav-item" style={{ width:'100%', background:'none', border:'none', cursor:'pointer', color:'inherit', textAlign:'left' }}>
            <span>🚪</span> Logout
          </button>
        </nav>

        <div style={{ padding:'1rem 1.5rem', borderTop:'1px solid rgba(255,255,255,0.06)', fontSize:'0.8rem' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.6rem' }}>
            <div style={{ width:32, height:32, borderRadius:'50%', background:'var(--vke-blue)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Barlow Condensed, sans-serif', fontWeight:700, fontSize:'0.85rem', color:'#fff', flexShrink:0 }}>
              {user?.avatar ? <img src={user.avatar} alt="" style={{width:32,height:32,borderRadius:'50%',objectFit:'cover'}}/> : user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ color:'#fff', fontWeight:600 }}>{user?.name}</div>
              <div style={{ color:'var(--smoke)', fontSize:'0.72rem' }}>{user?.email || user?.phone}</div>
            </div>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <div className="admin-topbar">
          <button onClick={()=>setOpen(o=>!o)} style={{ background:'none', border:'none', color:'var(--white)', cursor:'pointer', display:'flex', flexDirection:'column', gap:4, padding:8 }}>
            <span style={{display:'block',width:20,height:2,background:'currentColor'}}/>
            <span style={{display:'block',width:20,height:2,background:'currentColor'}}/>
            <span style={{display:'block',width:20,height:2,background:'currentColor'}}/>
          </button>
          <div style={{ fontFamily:'Barlow Condensed, sans-serif', fontWeight:700, fontSize:'1rem', textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--white)' }}>
            My Portal
          </div>
          <Link to="/contact" className="btn-sm primary">+ New Enquiry</Link>
        </div>
        <div className="admin-content"><Outlet /></div>
      </div>

      {open && <div onClick={()=>setOpen(false)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',zIndex:99}}/>}
    </div>
  );
}
