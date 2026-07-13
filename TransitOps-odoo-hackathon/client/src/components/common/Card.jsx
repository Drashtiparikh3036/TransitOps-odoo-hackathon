export default function Card({
  children,
  className = '',
  noPadding = false,
  glass = false,
  onClick,
}) {
  const Component = onClick ? 'button' : 'div';
  
  return (
    <Component
      onClick={onClick}
      className={`
        rounded-xl border shadow-sm transition-all
        ${glass ? 'glass' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'}
        ${onClick ? 'cursor-pointer hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 text-left w-full' : ''}
        ${!noPadding ? 'p-5 sm:p-6' : ''}
        ${className}
      `}
    >
      {children}
    </Component>
  );
}

export function CardHeader({ title, subtitle, action, className = '' }) {
  return (
    <div className={`mb-4 flex items-start justify-between gap-4 ${className}`}>
      <div>
        {title && <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>}
        {subtitle && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export function CardFooter({ children, className = '' }) {
  return (
    <div className={`mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 ${className}`}>
      {children}
    </div>
  );
}
