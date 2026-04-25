import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api, { AUTH_TOKEN_STORAGE_KEY } from '../lib/api';

const AuthContext = createContext();
const USER_STORAGE_KEY = 'legalease-user';

function readStoredUser() {
  const saved = localStorage.getItem(USER_STORAGE_KEY);
  return saved ? JSON.parse(saved) : null;
}

function persistSession(user, token) {
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
}

function clearSession() {
  localStorage.removeItem(USER_STORAGE_KEY);
  localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(false);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const token = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);

    if (!token) {
      setIsBootstrapping(false);
      return undefined;
    }

    async function hydrateUser() {
      try {
        const { data } = await api.get('/auth/me');

        if (!isMounted) return;

        setUser(data.user);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
      } catch {
        if (!isMounted) return;

        setUser(null);
        clearSession();
      } finally {
        if (isMounted) {
          setIsBootstrapping(false);
        }
      }
    }

    hydrateUser();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    setLoading(true);

    try {
      const { data } = await api.post('/auth/login', { email, password });
      setUser(data.user);
      persistSession(data.user, data.token);
      return data.user;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async ({ name, email, password, role }) => {
    setLoading(true);

    try {
      const { data } = await api.post('/auth/register', { name, email, password, role });
      return data.user;
    } finally {
      setLoading(false);
    }
  }, []);

  const loginWithGoogle = useCallback(async ({ credential, role }) => {
    setLoading(true);

    try {
      const { data } = await api.post('/auth/google', { credential, role });
      setUser(data.user);
      persistSession(data.user, data.token);
      return data.user;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    clearSession();
  }, []);

  const isAuthenticated = Boolean(user);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        loading,
        isBootstrapping,
        login,
        register,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
