import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api.js';
import { IS_LOCAL_TEST_MODE } from '../config.js';
import {
  cleanupLegacyKeys,
  loadLocalSession,
  saveLocalSession,
  clearLocalSession,
  registerLocalUser,
  loginLocalUser,
  initLocalAdmin,
} from '../services/localAuth.js';

const AuthContext = createContext(null);

const SESSION_KEY = 'swms_session';

function normalizeUser(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = raw.id ?? raw._id ?? raw.userId ?? null;
  const name = raw.name ?? raw.fullName ?? raw.username ?? '';
  const email = raw.email ?? '';
  const role = String(raw.role || 'user').toLowerCase();
  if (!email) return null;
  return { id, name, email, role };
}

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const user = normalizeUser(parsed.user || parsed);
    const token = parsed.token || parsed.accessToken || null;
    if (!user) return null;
    return { user, token };
  } catch {
    return null;
  }
}

function persistSession(session) {
  if (!session?.user) {
    localStorage.removeItem(SESSION_KEY);
    return;
  }
  const safe = { user: session.user, token: session.token || null };
  localStorage.setItem(SESSION_KEY, JSON.stringify(safe));
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    cleanupLegacyKeys();
    if (IS_LOCAL_TEST_MODE) return loadLocalSession();
    return loadSession();
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (IS_LOCAL_TEST_MODE) {
      saveLocalSession(session);
    } else {
      persistSession(session);
    }
  }, [session]);

  const register = async ({ name, email, password }) => {
    if (IS_LOCAL_TEST_MODE) {
      const res = await registerLocalUser({ name, email, password });
      return { ok: true, message: res.message || 'Registration successful. Please log in.', data: res };
    }
    const payload = { name: name.trim(), email: email.trim().toLowerCase(), password };
    const res = await api.register(payload);
    // Do NOT auto-login.
    return {
      ok: true,
      message: (res && (res.message || res.msg)) || 'Registration successful. Please log in.',
      data: res,
    };
  };

  const login = async ({ email, password }) => {
    if (IS_LOCAL_TEST_MODE) {
      const res = await loginLocalUser({ email, password });
      const next = { user: res.user, token: res.token || 'local-test-session' };
      setSession(next);
      return { ok: true, user: res.user, token: next.token };
    }
    const payload = { email: email.trim().toLowerCase(), password };
    const res = await api.login(payload);
    // Support common API shapes: {token,user} or {data:{token,user}} or {accessToken,user}
    const container = res?.data && typeof res.data === 'object' ? res.data : res;
    const token = container?.token || container?.accessToken || container?.jwt || null;
    const user = normalizeUser(container?.user || container?.account || container?.profile || container);
    if (!user) {
      throw new Error('Login succeeded but the server response did not include a valid user. Please check the backend response format.');
    }
    const next = { user, token };
    setSession(next);
    return { ok: true, user, token };
  };

  const logout = () => {
    if (IS_LOCAL_TEST_MODE) clearLocalSession();
    setSession(null);
  };

  const refreshMe = async () => {
    if (IS_LOCAL_TEST_MODE) return session?.user || null;
    if (!session?.token) return null;
    setLoading(true);
    try {
      const res = await api.me(session.token);
      const container = res?.data && typeof res.data === 'object' ? res.data : res;
      const user = normalizeUser(container?.user || container);
      if (user) setSession((prev) => ({ ...(prev || {}), user, token: prev?.token || session.token }));
      return user;
    } finally {
      setLoading(false);
    }
  };

  // Dev-only helper for local testing (not exposed in production build / api mode).
  const createLocalTestAdmin = async (opts) => {
    if (!IS_LOCAL_TEST_MODE) throw new Error('Local test admin creation is only available in local test mode.');
    return initLocalAdmin(opts);
  };

  const value = useMemo(
    () => ({
      currentUser: session?.user || null,
      token: session?.token || null,
      isAuthenticated: !!session?.user,
      isLocalTestMode: IS_LOCAL_TEST_MODE,
      loading,
      register,
      login,
      logout,
      refreshMe,
      createLocalTestAdmin,
    }),
    [session, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
