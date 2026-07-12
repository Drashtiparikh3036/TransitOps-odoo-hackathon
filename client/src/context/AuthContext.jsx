import { createContext, useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';

export const AuthContext = createContext(null);

const TOKEN_KEY = 'fleetops_auth_token';
const USER_KEY = 'fleetops_user';
const SESSION_TIMEOUT = 30 * 60 * 1000;

// Mock user for demo
const MOCK_USER = {
  id: '1',
  firstName: 'Alex',
  lastName: 'Johnson',
  name: 'Alex Johnson',
  email: 'admin@fleetops.com',
  role: 'admin',
  avatar: null,
  department: 'Fleet Operations',
  phone: '+1 (555) 000-0001',
  joinedAt: '2022-01-15',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const u = sessionStorage.getItem(USER_KEY) || localStorage.getItem(USER_KEY);
      return u ? JSON.parse(u) : null;
    } catch { return null; }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const sessionTimerRef = useRef(null);

  const resetSessionTimer = useCallback(() => {
    if (sessionTimerRef.current) clearTimeout(sessionTimerRef.current);
    sessionTimerRef.current = setTimeout(() => {
      setUser(null);
      localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY);
      sessionStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(USER_KEY);
      toast.error('Session expired. Please log in again.');
    }, SESSION_TIMEOUT);
  }, []);

  useEffect(() => {
    setIsInitialized(true);
    const events = ['mousedown','keydown','scroll','touchstart'];
    events.forEach(e => window.addEventListener(e, resetSessionTimer));
    return () => {
      events.forEach(e => window.removeEventListener(e, resetSessionTimer));
      if (sessionTimerRef.current) clearTimeout(sessionTimerRef.current);
    };
  }, [resetSessionTimer]);

  const login = useCallback(async (credentials) => {
    setIsLoading(true);
    try {
      // Simulate API call - replace with real API
      await new Promise(r => setTimeout(r, 1200));
      if (credentials.email === 'admin@fleetops.com' && credentials.password === 'admin123') {
        const token = 'mock_jwt_token_' + Date.now();
        const storage = credentials.rememberMe ? localStorage : sessionStorage;
        storage.setItem(TOKEN_KEY, token);
        storage.setItem(USER_KEY, JSON.stringify(MOCK_USER));
        setUser(MOCK_USER);
        resetSessionTimer();
        toast.success(`Welcome back, ${MOCK_USER.firstName}!`);
        return { success: true };
      } else {
        const msg = 'Invalid email or password.';
        toast.error(msg);
        return { success: false, error: msg };
      }
    } catch (error) {
      const msg = 'Login failed. Please try again.';
      toast.error(msg);
      return { success: false, error: msg };
    } finally {
      setIsLoading(false);
    }
  }, [resetSessionTimer]);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(USER_KEY);
    setUser(null);
    if (sessionTimerRef.current) clearTimeout(sessionTimerRef.current);
    toast.success('Logged out successfully.');
  }, []);

  const updateUser = useCallback((updates) => {
    setUser(prev => {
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
