import StorageService from './storage.service.js';

const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'user';
const REMEMBER_KEY = 'remember_me';

const AuthService = {
  getToken() {
    return StorageService.get(TOKEN_KEY) || StorageService.getSession(TOKEN_KEY);
  },

  setToken(token, rememberMe = false) {
    if (rememberMe) {
      StorageService.set(TOKEN_KEY, token);
    } else {
      StorageService.setSession(TOKEN_KEY, token);
    }
  },

  getRefreshToken() {
    return StorageService.get(REFRESH_TOKEN_KEY);
  },

  setRefreshToken(token) {
    StorageService.set(REFRESH_TOKEN_KEY, token);
  },

  getUser() {
    return StorageService.get(USER_KEY) || StorageService.getSession(USER_KEY);
  },

  setUser(user, rememberMe = false) {
    if (rememberMe) {
      StorageService.set(USER_KEY, user);
    } else {
      StorageService.setSession(USER_KEY, user);
    }
  },

  isRemembered() {
    return StorageService.get(REMEMBER_KEY) || false;
  },

  setRememberMe(value) {
    StorageService.set(REMEMBER_KEY, value);
  },

  isAuthenticated() {
    return !!this.getToken();
  },

  clearAuth() {
    StorageService.remove(TOKEN_KEY);
    StorageService.remove(REFRESH_TOKEN_KEY);
    StorageService.remove(USER_KEY);
    StorageService.removeSession(TOKEN_KEY);
    StorageService.removeSession(USER_KEY);
  },

  parseJWT(token) {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch {
      return null;
    }
  },

  isTokenExpired(token) {
    const payload = this.parseJWT(token);
    if (!payload || !payload.exp) return true;
    return Date.now() >= payload.exp * 1000;
  },
};

export default AuthService;
