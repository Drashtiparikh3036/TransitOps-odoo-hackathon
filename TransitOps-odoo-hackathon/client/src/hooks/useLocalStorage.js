import { useState, useCallback } from 'react';
export const useLocalStorage = (key, initialValue) => {
  const [sv, setSv] = useState(() => { try { const i = localStorage.getItem(key); return i ? JSON.parse(i) : initialValue; } catch { return initialValue; } });
  const setValue = useCallback((value) => { try { const v = value instanceof Function ? value(sv) : value; setSv(v); localStorage.setItem(key, JSON.stringify(v)); } catch(e) { console.error(e); } }, [key, sv]);
  const removeValue = useCallback(() => { localStorage.removeItem(key); setSv(initialValue); }, [key, initialValue]);
  return [sv, setValue, removeValue];
};
