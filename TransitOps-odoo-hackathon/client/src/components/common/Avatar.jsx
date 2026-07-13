import { getInitials } from '../../utils/helpers.js';

export default function Avatar({
  src,
  alt = 'Avatar',
  name,
  size = 'md', // sm, md, lg, xl
  className = '',
}) {
  const sizeClasses = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base',
    xl: 'h-16 w-16 text-xl',
  };

  const getColors = (str) => {
    if (!str) return 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300';
    // Simple hash to pick a consistent color based on name
    const colors = [
      'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
      'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300',
      'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300',
      'bg-pink-100 text-pink-700 dark:bg-pink-900/50 dark:text-pink-300',
      'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300',
      'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300',
    ];
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full overflow-hidden ${sizeClasses[size]} ${!src && name ? getColors(name) : 'bg-slate-200 dark:bg-slate-800'} ${className}`}
    >
      {src ? (
        <img
          src={src}
          alt={alt || name}
          className="h-full w-full object-cover"
          onError={(e) => {
            e.target.style.display = 'none';
            // Fallback will be initials below if the image fails to load
          }}
        />
      ) : name ? (
        <span className="font-semibold">{getInitials(name)}</span>
      ) : (
        <span className="text-slate-400 dark:text-slate-500">?</span>
      )}
    </div>
  );
}
