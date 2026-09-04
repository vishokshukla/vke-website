import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

const AuthContext = createContext(null);

const API = process.env.REACT_APP_API_URL || '';

// How long before token expiry to silently refresh (in ms)
// JWT is 30 days — refresh after 25 days of inactivity
const REFRESH_THRESHOLD_DAYS = 25;
const REFRESH_THRESHOLD_MS   = REFRESH_THRESHOLD_DAYS * 24 * 60 * 60 * 1000;

// ── Token helpers ────────────────────────────────────────────
function saveToken(token) {
  localStorage.setItem('vke_token', token);
  localStorage.setItem('vke_token_saved_at', Date.now().toString());
}

function clearToken() {
  localStorage.removeItem('vke_token');
  localStorage.removeItem('vke_token_saved_at');
}

function getStoredToken() {
  return localStorage.getItem('vke_token') || null;
}

function getTokenAge() {
  const savedAt = localStorage.getItem('vke_token_saved_at');
  if (!savedAt) return Infinity;
  return Date.now() - parseInt(savedAt, 10);
}

function isTokenExpired() {
  // 30 days = token lifetime set in JWT (server/routes/auth.js)
  const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;
  return getTokenAge() > THIRTY_DAYS;
}

// ── Provider ─────────────────────────────────────────────────
export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken]     = useState(() => getStoredToken());
  const refreshTimer          = useRef(null);

  // Save auth state
  const saveAuth = useCallback((newToken, newUser) => {
    saveToken(newToken);
    setToken(newToken);
    setUser(newUser);
  }, []);

  // Logout — clear everything
  const logout = useCallback((reason = '') => {
    clearToken();
    setToken(null);
    setUser(null);
    if (refreshTimer.current) clearTimeout(refreshTimer.current);
    if (reason) console.log('Logged out:', reason);
  }, []);

  // Fetch with auth header — handles 401 automatically
  const authFetch = useCallback(async (url, options = {}) => {
    const t = getStoredToken();
    const res = await fetch(`${API}${url}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(t ? { Authorization: `Bearer ${t}` } : {}),
        ...options.headers,
      },
    });

    const data = await res.json().catch(() => ({}));

    // If server says token is invalid, log out silently
    if (res.status === 401) {
      logout('token_invalid');
    }

    return { ok: res.ok, status: res.status, data };
  }, [logout]);

  // Verify token with server and return user
  const fetchMe = useCallback(async (t) => {
    if (!t) { setLoading(false); return null; }

    // Check if token is older than 30 days locally (no server round-trip)
    if (isTokenExpired()) {
      logout('token_expired_locally');
      setLoading(false);
      return null;
    }

    try {
      const res = await fetch(`${API}/api/auth/me`, {
        headers: { Authorization: `Bearer ${t}` },
      });

      if (res.status === 401) {
        logout('token_rejected_by_server');
        setLoading(false);
        return null;
      }

      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
        setLoading(false);
        return data.user;
      } else {
        logout('invalid_user_response');
        setLoading(false);
        return null;
      }
    } catch (err) {
      // Network error — keep user logged in, don't force logout
      console.warn('Network error fetching user, keeping session:', err.message);
      setLoading(false);
      return null;
    }
  }, [logout]);

  // Schedule silent token refresh before expiry
  const scheduleRefresh = useCallback(() => {
    if (refreshTimer.current) clearTimeout(refreshTimer.current);

    const age = getTokenAge();
    const timeUntilRefresh = Math.max(0, REFRESH_THRESHOLD_MS - age);

    refreshTimer.current = setTimeout(async () => {
      const t = getStoredToken();
      if (!t) return;

      // Re-verify with server — if still valid, update saved_at timestamp
      // (acts as a sliding window refresh without a dedicated refresh endpoint)
      try {
        const res = await fetch(`${API}/api/auth/me`, {
          headers: { Authorization: `Bearer ${t}` },
        });
        if (res.ok) {
          // Token still valid — reset the timestamp so clock resets
          localStorage.setItem('vke_token_saved_at', Date.now().toString());
          console.log('Session refreshed silently');
          scheduleRefresh(); // schedule next refresh
        } else {
          logout('session_expired_on_refresh');
        }
      } catch(e) { /* network error, don't log out */ }
    }, timeUntilRefresh);
  }, [logout]);

  // On mount: verify stored token
  useEffect(() => {
    const t = getStoredToken();
    if (t) {
      fetchMe(t).then(u => {
        if (u) scheduleRefresh();
      });
    } else {
      setLoading(false);
    }
    return () => { if (refreshTimer.current) clearTimeout(refreshTimer.current); };
  }, []); // eslint-disable-line

  // When token changes (login/logout): re-schedule refresh
  useEffect(() => {
    if (token) scheduleRefresh();
    else if (refreshTimer.current) clearTimeout(refreshTimer.current);
  }, [token, scheduleRefresh]);

  // Listen for storage events (another tab logs out)
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'vke_token') {
        if (!e.newValue) {
          // Another tab logged out
          setToken(null);
          setUser(null);
        } else if (e.newValue !== token) {
          // Another tab logged in with different account
          setToken(e.newValue);
          fetchMe(e.newValue);
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [token, fetchMe]);

  const value = {
    user,
    token,
    loading,
    isAdmin:   user?.role === 'admin',
    isLoggedIn: !!user,
    saveAuth,
    logout,
    authFetch,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
