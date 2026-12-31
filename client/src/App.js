import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { GOOGLE_ENABLED, GOOGLE_CLIENT_ID } from './utils/google';
import { AuthProvider, useAuth } from './context/AuthContext';

// Public pages
import Navbar      from './components/Navbar';
import ScrollToTop from './components/ScrollToTop';
import Home        from './pages/Home';
import About       from './pages/About';
import Services    from './pages/Services';
import Projects    from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Gallery     from './pages/Gallery';
import Contact     from './pages/Contact';

// Auth pages
import Login          from './pages/Login';
import Register       from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import CompanyProfilePublic from './pages/CompanyProfilePublic';
import ResetPassword  from './pages/ResetPassword';

// Admin pages
import AdminLayout       from './pages/admin/AdminLayout';
import AdminDashboard    from './pages/admin/Dashboard';
import AdminEnquiries    from './pages/admin/Enquiries';
import AdminEnquiryDetail from './pages/admin/EnquiryDetail';
import AdminProjects     from './pages/admin/Projects';
import FeaturedProjects  from './pages/admin/FeaturedProjects';
import AdminServices     from './pages/admin/Services';
import AdminStaff        from './pages/admin/Staff';
import AdminUsers        from './pages/admin/Users';
import AdminSettings     from './pages/admin/Settings';
import Monitoring        from './pages/admin/Monitoring';
import CompanyProfile    from './pages/admin/CompanyProfile';
import AdminGallery      from './pages/admin/Gallery';
import ToolsTackles      from './pages/admin/ToolsTackles';
import ProfileSettings   from './pages/admin/ProfileSettings';

// Portal pages
import PortalLayout   from './pages/portal/PortalLayout';
import PortalDashboard from './pages/portal/Dashboard';
import PortalEnquiries from './pages/portal/MyEnquiries';
import PortalProfile  from './pages/portal/Profile';

// ── Route guards ──────────────────────────────────────────
function RequireAuth({ children }) {
  const { isLoggedIn, loading } = useAuth();
  if (loading) return <div className="page-loading"><div className="spinner"/><p>Loading...</p></div>;
  return isLoggedIn ? children : <Navigate to="/login" replace />;
}

function RequireAdmin({ children }) {
  const { isAdmin, isLoggedIn, loading } = useAuth();
  if (loading) return <div className="page-loading"><div className="spinner"/><p>Loading...</p></div>;
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  if (!isAdmin)    return <Navigate to="/portal" replace />;
  return children;
}

// Shows a readable error instead of a blank white page if any component crashes
class ErrorBoundary extends React.Component {
  constructor(p) { super(p); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error('App crashed:', error, info); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#0f1623', color:'#fff', fontFamily:'Arial,sans-serif', padding:24, textAlign:'center' }}>
        <div>
          <h2 style={{ marginBottom:12 }}>Something went wrong</h2>
          <p style={{ opacity:.7, marginBottom:20 }}>{String(this.state.error?.message || this.state.error)}</p>
          <button onClick={() => window.location.assign('/')} style={{ padding:'10px 22px', background:'#29A9E1', color:'#fff', border:0, borderRadius:4, cursor:'pointer' }}>Reload</button>
        </div>
      </div>
    );
  }
}

// Only mount the Google provider when a real client id exists
function GoogleWrapper({ children }) {
  return GOOGLE_ENABLED
    ? <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>{children}</GoogleOAuthProvider>
    : children;
}

function RedirectIfAuth({ children }) {
  const { isLoggedIn, isAdmin, loading } = useAuth();
  if (loading) return <div className="page-loading"><div className="spinner"/></div>;
  if (isLoggedIn) return <Navigate to={isAdmin ? '/admin' : '/portal'} replace />;
  return children;
}

function PublicLayout({ children }) {
  return <><Navbar />{children}</>;
}

function App() {
  return (
    <ErrorBoundary><GoogleWrapper>
      <AuthProvider>
        <Router>
          <ScrollToTop />
          <Routes>
            {/* ── Public ───────────────────────── */}
            <Route path="/"         element={<PublicLayout><Home /></PublicLayout>} />
            <Route path="/about"    element={<PublicLayout><About /></PublicLayout>} />
            <Route path="/services" element={<PublicLayout><Services /></PublicLayout>} />
            <Route path="/projects" element={<PublicLayout><Projects /></PublicLayout>} />
            <Route path="/projects/:id" element={<PublicLayout><ProjectDetail /></PublicLayout>} />
            <Route path="/gallery"  element={<PublicLayout><Gallery /></PublicLayout>} />
            <Route path="/contact"           element={<PublicLayout><Contact /></PublicLayout>} />
            <Route path="/company-profile"      element={<PublicLayout><CompanyProfilePublic /></PublicLayout>} />

            {/* ── Auth ─────────────────────────── */}
            <Route path="/login"           element={<RedirectIfAuth><Login /></RedirectIfAuth>} />
            <Route path="/register"        element={<RedirectIfAuth><Register /></RedirectIfAuth>} />
            <Route path="/forgot-password" element={<RedirectIfAuth><ForgotPassword /></RedirectIfAuth>} />
            <Route path="/reset-password"  element={<ResetPassword />} />

            {/* ── Admin ────────────────────────── */}
            <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
              <Route index                    element={<AdminDashboard />} />
              <Route path="enquiries"         element={<AdminEnquiries />} />
              <Route path="enquiries/:id"     element={<AdminEnquiryDetail />} />
              <Route path="projects"          element={<AdminProjects />} />
              <Route path="featured-projects" element={<FeaturedProjects />} />
              <Route path="services"          element={<AdminServices />} />
              <Route path="staff"             element={<AdminStaff />} />
              <Route path="users"             element={<AdminUsers />} />
              <Route path="settings"          element={<AdminSettings />} />
              <Route path="monitoring"        element={<Monitoring />} />
              <Route path="company-profile"   element={<CompanyProfile />} />
              <Route path="gallery"             element={<AdminGallery />} />
              <Route path="tools"               element={<ToolsTackles />} />
              <Route path="profile-settings"    element={<ProfileSettings />} />
            </Route>

            {/* ── User Portal ──────────────────── */}
            <Route path="/portal" element={<RequireAuth><PortalLayout /></RequireAuth>}>
              <Route index              element={<PortalDashboard />} />
              <Route path="enquiries"   element={<PortalEnquiries />} />
              <Route path="profile"     element={<PortalProfile />} />
            </Route>

            {/* ── Fallback ─────────────────────── */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </GoogleWrapper></ErrorBoundary>
  );
}

export default App;
