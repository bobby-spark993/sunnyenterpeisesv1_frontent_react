import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axiosConfig';

const AuthContext = createContext(null);

// ── Session helpers ────────────────────────────────────────────────────────────
const SESSION_KEYS = { TOKEN: 'token', USER: 'user' };

const saveSession  = (token, user) => {
  localStorage.setItem(SESSION_KEYS.TOKEN, token);
  localStorage.setItem(SESSION_KEYS.USER, JSON.stringify(user));
};

const clearSession = () => {
  localStorage.removeItem(SESSION_KEYS.TOKEN);
  localStorage.removeItem(SESSION_KEYS.USER);
};

const loadFromStorage = (key, parse = false) => {
  const val = localStorage.getItem(key);
  if (!val) return null;
  return parse ? JSON.parse(val) : val;
};

// ── Build user object from API response ───────────────────────────────────────
const buildUser = (data) => ({
  email:       data.email,
  firstName:   data.firstName,
  lastName:    data.lastName,
  role:        data.role,
  photoUrl:    data.photoUrl     ?? null,
  lastLoginAt: data.lastLoginAt  ?? null,
  lastLogoutAt:data.lastLogoutAt ?? null,
  createdAt:   data.createdAt    ?? null,
  createdIp:   data.createdIp    ?? null,
  redirectUrl: data.redirectUrl  ?? null,
});

// ── Provider ──────────────────────────────────────────────────────────────────
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => loadFromStorage(SESSION_KEYS.TOKEN));
  const [user,  setUser]  = useState(() => loadFromStorage(SESSION_KEYS.USER, true));

  // ── Sync state → localStorage ──────────────────────────────────────────────
  useEffect(() => {
    if (token && user) {
      saveSession(token, user);
    } else {
      clearSession();
    }
  }, [token, user]);

  // ── Auth actions ───────────────────────────────────────────────────────────
  const login = async (email, password) => {
    const { data } = await api.post('/auth/authenticate', { email, password });
    setToken(data.token);
    setUser(buildUser(data));
    return data;
  };

  const register = async (formData) => {
    // formData is a FormData object — axiosConfig handles Content-Type automatically
    const { data } = await api.post('/auth/register', formData);
    return data;
  };

  const logout = useCallback(async () => {
    try {
      if (token) {
        await api.post('/auth/logout');
      }
    } catch (err) {
      // ✅ always clear session even if API call fails
      console.warn('Logout API error (ignored):', err?.response?.status);
    } finally {
      setToken(null);
      setUser(null);
    }
  }, [token]);

  const isAuthenticated = useCallback(
    () => !!token && !!user,
    [token, user]
  );

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}

export default AuthContext;