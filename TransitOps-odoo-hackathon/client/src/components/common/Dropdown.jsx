import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Dropdown({
  trigger,
  children,
  align = 'right', // left, right
  width = 'w-56',
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleEsc = (e) => {
    if (e.key === 'Escape') setIsOpen(false);
  };

  return (
    <div 
      className="relative inline-block text-left" 
      ref={dropdownRef}
      onKeyDown={handleEsc}
    >
      <div onClick={() => setIsOpen(!isOpen)} className="inline-flex cursor-pointer">
        {trigger}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.15 }}
            className={`
              absolute z-50 mt-2 rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-800
              ${align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left'}
              ${width}
              ${className}
            `}
          >
            <div 
              className="py-1" 
              role="menu" 
              aria-orientation="vertical"
              onClick={() => setIsOpen(false)} // Close on item click by default
            >
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function DropdownItem({ children, onClick, icon, className = '', danger = false }) {
  return (
    <button
      onClick={onClick}
      className={`
        flex w-full items-center gap-2 px-4 py-2 text-sm transition-colors
        ${danger 
          ? 'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10' 
          : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700'}
        ${className}
      `}
      role="menuitem"
    >
      {icon && <span className="flex items-center justify-center">{icon}</span>}
      {children}
    </button>
  );
}

export function DropdownDivider() {
  return <div className="my-1 border-t border-slate-100 dark:border-slate-700"></div>;
}
