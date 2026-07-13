import { createContext, useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { authApi } from '../api/auth.api.js';

export const AuthContext = createContext(null);

const TOKEN_KEY = 'fleetops_auth_token';
const REFRESH_TOKEN_KEY = 'fleetops_refresh_token';
const USER_KEY = 'fleetops_user';
const SESSION_TIMEOUT = 30 * 60 * 1000;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const u = sessionStorage.getItem(USER_KEY) || localStorage.getItem(USER_KEY);
      return u ? JSON.parse(u) : null;
    } catch { return null; }
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);
  const sessionTimerRef = useRef(null);

  const resetSessionTimer = useCallback(() => {
    if (sessionTimerRef.current) clearTimeout(sessionTimerRef.current);
    sessionTimerRef.current = setTimeout(() => {
      logout();
      toast.error('Session expired due to inactivity. Please log in again.');
    }, SESSION_TIMEOUT);
  }, []);

  const logout = useCallback(async () => {
    try {
      const rt = localStorage.getItem(REFRESH_TOKEN_KEY) || sessionStorage.getItem(REFRESH_TOKEN_KEY);
      if (rt) {
        await authApi.logout(rt);
      }
    } catch (e) {
      console.error('Logout request failed:', e);
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(REFRESH_TOKEN_KEY);
      sessionStorage.removeItem(USER_KEY);
      setUser(null);
      if (sessionTimerRef.current) clearTimeout(sessionTimerRef.current);
    }
  }, []);

  // Initialize and verify authentication status
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
      if (token) {
        try {
          const res = await authApi.getProfile();
          const profile = res.data.data;
          setUser(profile);
          resetSessionTimer();
        } catch (err) {
          console.error('Failed to restore session:', err);
          logout();
        }
      }
      setIsLoading(false);
      setIsInitialized(true);
    };

    initializeAuth();

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    const resetTimerWrapper = () => {
      if (localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY)) {
        resetSessionTimer();
      }
    };

    events.forEach(e => window.addEventListener(e, resetTimerWrapper));
    return () => {
      events.forEach(e => window.removeEventListener(e, resetTimerWrapper));
      if (sessionTimerRef.current) clearTimeout(sessionTimerRef.current);
    };
  }, [resetSessionTimer, logout]);

  const login = useCallback(async (credentials) => {
    setIsLoading(true);
    try {
      const res = await authApi.login({
        email: credentials.email,
        password: credentials.password
      });

      const { accessToken, refreshToken, user: loggedUser } = res.data.data;
      const storage = credentials.rememberMe ? localStorage : sessionStorage;

      storage.setItem(TOKEN_KEY, accessToken);
      storage.setItem(REFRESH_TOKEN_KEY, refreshToken);
      storage.setItem(USER_KEY, JSON.stringify(loggedUser));

      setUser(loggedUser);
      resetSessionTimer();
      toast.success(`Welcome back, ${loggedUser.firstName || 'User'}!`);
      return { success: true };
    } catch (error) {
      const msg = error.response?.data?.message || 'Login failed. Please try again.';
      toast.error(msg);
      return { success: false, error: msg };
    } finally {
      setIsLoading(false);
    }
  }, [resetSessionTimer]);

  const updateUser = useCallback((updates) => {
    setUser(prev => {
      if (!prev) return null;
      const updated = { ...prev, ...updates };
      const stored = sessionStorage.getItem(USER_KEY) ? sessionStorage : localStorage;
      stored.setItem(USER_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, isLoading, isInitialized, isAuthenticated, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}
