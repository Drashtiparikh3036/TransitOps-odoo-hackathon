import { useState, useEffect } from 'react';
export const useDebounce = (value, delay = 300) => { const [dv, setDv] = useState(value); useEffect(() => { const h = setTimeout(() => setDv(value), delay); return () => clearTimeout(h); }, [value, delay]); return dv; };
