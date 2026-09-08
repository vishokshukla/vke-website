import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const NAV_ITEMS = [
  ['/', 'Home'],
  ['/about', 'About'],
  ['/services', 'Services'],
  ['/projects', 'Projects'],
  ['/gallery', 'Gallery'],
  ['/contact', 'Contact'],
  ['/company-profile', 'Company Profile'],
];

export default function Navbar() {
  const { isLoggedIn, isAdmin, user, logout } = useAuth();
  const [scrolled, setScrolled]   = useState(false);
  const [open, setOpen]           = useState(false);
  const [userMenu, setUserMenu]   = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserMenu(false);
    setOpen(false);
  };

  // Avatar — Google URL, or initial. avatarImageId is loaded by Profile page only (too expensive in navbar)
  const AvatarBadge = ({ size = 22 }) => (
    <span style={{ width:size, height:size, borderRadius:'50%', overflow:'hidden', background:'var(--vke-blue)', display:'flex', alignItems:'center', justifyContent:'center', fontSize: size * 0.45 + 'px', fontWeight:700, flexShrink:0 }}>
      {user?.avatar
        ? <img src={user.avatar} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
        : user?.name?.charAt(0).toUpperCase()
      }
    </span>
  );

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-inner">

        {/* Logo */}
        <Link to="/" className="nav-logo" onClick={() => setOpen(false)}>
          <Logo size={40} textSize="1.15rem" />
        </Link>

        {/* Nav links */}
        <div className={`nav-links ${open ? 'open' : ''}`}>
          {NAV_ITEMS.map(([path, label]) => (
            <NavLink key={path} to={path} end={path === '/'}
              className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
              onClick={() => setOpen(false)}>
              {label}
            </NavLink>
          ))}

          {/* Mobile-only auth block */}
          <div className="nav-auth-mobile">
            {isLoggedIn ? (
              <>
                <NavLink
                  to={isAdmin ? '/admin' : '/portal'}
                  className="nav-link"
                  onClick={() => setOpen(false)}>
                  {isAdmin ? '⚙️ Admin Panel' : '📋 My Portal'}
                </NavLink>
                {/* Regular users get Get a Quote in mobile menu */}
                {!isAdmin && (
                  <NavLink to="/contact" className="nav-link" onClick={() => setOpen(false)}>
                    📝 Get a Quote
                  </NavLink>
                )}
                <button
                  onClick={handleLogout}
                  className="nav-link"
                  style={{ background:'none', border:'none', cursor:'pointer', width:'100%', textAlign:'left', color:'#f87171', fontFamily:'inherit', fontSize:'inherit' }}>
                  🚪 Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login"   className="nav-link" onClick={() => setOpen(false)}>👤 Login</NavLink>
                <NavLink to="/contact" className="nav-link" onClick={() => setOpen(false)}>📝 Get a Quote</NavLink>
              </>
            )}
          </div>
        </div>

        {/* Desktop right side */}
        <div className="nav-right">
          {isLoggedIn ? (
            <>
              {/* User dropdown */}
              <div style={{ position:'relative' }}>
                <button
                  onClick={() => setUserMenu(m => !m)}
                  style={{ display:'flex', alignItems:'center', gap:'0.45rem', background:'rgba(41,169,225,0.1)', border:'1px solid rgba(41,169,225,0.3)', borderRadius:4, padding:'0.3rem 0.65rem', cursor:'pointer', color:'var(--white)', fontFamily:'Barlow Condensed,sans-serif', fontSize:'0.8rem', fontWeight:600, letterSpacing:'0.06em' }}>
                  <AvatarBadge size={22} />
                  {user?.name?.split(' ')[0]}
                  <span style={{ fontSize:'0.55rem', opacity:0.6 }}>▼</span>
                </button>

                {userMenu && (
                  <>
                    <div onClick={() => setUserMenu(false)} style={{ position:'fixed', inset:0, zIndex:99 }} />
                    <div style={{ position:'absolute', top:'calc(100% + 8px)', right:0, background:'var(--steel-mid)', border:'1px solid rgba(41,169,225,0.2)', borderRadius:6, minWidth:168, zIndex:100, overflow:'hidden', boxShadow:'0 8px 30px rgba(0,0,0,0.5)' }}>

                      {/* Portal / Admin link */}
                      <Link to={isAdmin ? '/admin' : '/portal'} onClick={() => setUserMenu(false)}
                        style={{ display:'flex', alignItems:'center', gap:'0.6rem', padding:'0.65rem 1rem', color:'var(--ash)', textDecoration:'none', fontSize:'0.82rem', fontFamily:'Barlow Condensed,sans-serif', letterSpacing:'0.06em', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                        {isAdmin ? '⚙️ Admin Panel' : '📋 My Portal'}
                      </Link>

                      {/* Admin also gets link to user portal view */}
                      {isAdmin && (
                        <Link to="/portal" onClick={() => setUserMenu(false)}
                          style={{ display:'flex', alignItems:'center', gap:'0.6rem', padding:'0.65rem 1rem', color:'var(--ash)', textDecoration:'none', fontSize:'0.82rem', fontFamily:'Barlow Condensed,sans-serif', letterSpacing:'0.06em', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                          👤 User Portal
                        </Link>
                      )}

                      {/* Profile link for regular users */}
                      {!isAdmin && (
                        <Link to="/portal/profile" onClick={() => setUserMenu(false)}
                          style={{ display:'flex', alignItems:'center', gap:'0.6rem', padding:'0.65rem 1rem', color:'var(--ash)', textDecoration:'none', fontSize:'0.82rem', fontFamily:'Barlow Condensed,sans-serif', letterSpacing:'0.06em', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                          👤 My Profile
                        </Link>
                      )}

                      <button onClick={handleLogout}
                        style={{ display:'flex', alignItems:'center', gap:'0.6rem', width:'100%', textAlign:'left', padding:'0.65rem 1rem', color:'#f87171', background:'none', border:'none', fontSize:'0.82rem', fontFamily:'Barlow Condensed,sans-serif', letterSpacing:'0.06em', cursor:'pointer' }}>
                        🚪 Logout
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Get a Quote button — ONLY for regular users, hidden for admin */}
              {!isAdmin && (
                <Link to="/contact" className="nav-cta">Get a Quote</Link>
              )}
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link" style={{ display:'flex', alignItems:'center', gap:'0.4rem' }}>
                👤 Login
              </Link>
              <Link to="/contact" className="nav-cta">Get a Quote</Link>
            </>
          )}
        </div>

        <button
          className={`hamburger ${open ? 'open' : ''}`}
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu">
          <span /><span /><span />
        </button>
      </div>
    </nav>
  );
}
