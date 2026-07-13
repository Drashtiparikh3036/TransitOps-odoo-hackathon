import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { capitalize } from '../../utils/formatters.js';

export default function Breadcrumb() {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter(x => x);

  if (pathnames.length === 0) return null;

  return (
    <nav className="flex items-center text-sm font-medium text-slate-500 dark:text-slate-400">
      <Link 
        to="/dashboard" 
        className="flex items-center hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
      >
        <Home size={16} />
      </Link>
      
      {pathnames.map((name, index) => {
        const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;
        
        // Don't show raw IDs in breadcrumbs if possible, or truncate them
        const displayName = name.length > 20 ? name.substring(0, 8) + '...' : capitalize(name.replace(/-/g, ' '));

        return (
          <div key={name} className="flex items-center">
            <ChevronRight size={14} className="mx-1.5 text-slate-400 dark:text-slate-500" />
            {isLast ? (
              <span className="text-slate-800 dark:text-slate-200" aria-current="page">
                {displayName}
              </span>
            ) : (
              <Link 
                to={routeTo} 
                className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                {displayName}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}
