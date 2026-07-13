import { useState, useEffect } from 'react';
export const useMediaQuery = (query) => { const [m, setM] = useState(() => window.matchMedia(query).matches); useEffect(() => { const mql = window.matchMedia(query); const h = (e) => setM(e.matches); mql.addEventListener('change', h); setM(mql.matches); return () => mql.removeEventListener('change', h); }, [query]); return m; };
export const useIsMobile = () => useMediaQuery('(max-width: 768px)');
export const useIsTablet = () => useMediaQuery('(max-width: 1024px)');
export const useIsDesktop = () => useMediaQuery('(min-width: 1025px)');
