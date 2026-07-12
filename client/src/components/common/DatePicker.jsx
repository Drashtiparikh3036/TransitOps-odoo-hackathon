import { forwardRef } from 'react';
import { Calendar } from 'lucide-react';

const DatePicker = forwardRef(({
  className = '',
  label,
  error,
  helperText,
  fullWidth = true,
  ...props
}, ref) => {
  return (
    <div className={`flex flex-col gap-1.5 ${fullWidth ? 'w-full' : ''} ${className}`}>
      {label && (
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
          {label} {props.required && <span className="text-red-500">*</span>}
        </label>
      )}
      
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
          <Calendar size={18} />
        </div>
        
        <input
          type="date"
          ref={ref}
          className={`
            flex h-10 w-full rounded-lg border bg-white pl-10 pr-3 py-2 text-sm text-slate-900 transition-colors
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
            disabled:cursor-not-allowed disabled:bg-slate-100 disabled:opacity-50
            dark:bg-slate-900 dark:text-white dark:border-slate-700
            dark:focus-visible:ring-blue-500 dark:disabled:bg-slate-800
            ${error ? 'border-red-500 focus-visible:ring-red-500 dark:border-red-500' : 'border-slate-300 hover:border-slate-400 dark:hover:border-slate-600'}
          `}
          {...props}
        />
      </div>
      
      {(error || helperText) && (
        <p className={`text-xs ${error ? 'text-red-500 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'}`}>
          {error || helperText}
        </p>
      )}
    </div>
  );
});

DatePicker.displayName = 'DatePicker';
export default DatePicker;
