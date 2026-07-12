const PREFIX = 'fleetops_';

const StorageService = {
  set(key, value) {
    try {
      localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(value));
    } catch (e) {
      console.error('StorageService.set error:', e);
    }
  },

  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(`${PREFIX}${key}`);
      return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
      console.error('StorageService.get error:', e);
      return defaultValue;
    }
  },

  remove(key) {
    localStorage.removeItem(`${PREFIX}${key}`);
  },

  clear() {
    Object.keys(localStorage)
      .filter(k => k.startsWith(PREFIX))
      .forEach(k => localStorage.removeItem(k));
  },

  setSession(key, value) {
    try {
      sessionStorage.setItem(`${PREFIX}${key}`, JSON.stringify(value));
    } catch (e) {
      console.error('StorageService.setSession error:', e);
    }
  },

  getSession(key, defaultValue = null) {
    try {
      const item = sessionStorage.getItem(`${PREFIX}${key}`);
      return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
      return defaultValue;
    }
  },

  removeSession(key) {
    sessionStorage.removeItem(`${PREFIX}${key}`);
  },
};

export default StorageService;
