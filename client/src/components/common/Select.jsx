import { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

const Select = forwardRef(({
  className = '',
  label,
  error,
  helperText,
  options = [],
  fullWidth = true,
  placeholder,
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
        <select
          ref={ref}
          className={`
            appearance-none flex h-10 w-full rounded-lg border bg-white px-3 py-2 text-sm transition-colors
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
            disabled:cursor-not-allowed disabled:bg-slate-100 disabled:opacity-50
            dark:bg-slate-900 dark:border-slate-700 dark:focus-visible:ring-blue-500 dark:disabled:bg-slate-800
            ${props.value === '' || props.value === undefined ? 'text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-white'}
            ${error ? 'border-red-500 focus-visible:ring-red-500 dark:border-red-500' : 'border-slate-300 hover:border-slate-400 dark:hover:border-slate-600'}
            pr-10
          `}
          {...props}
        >
          {placeholder && (
            <option value="" disabled hidden>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value} className="text-slate-900 dark:text-white">
              {option.label}
            </option>
          ))}
        </select>
        
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
          <ChevronDown size={18} />
        </div>
      </div>
      
      {(error || helperText) && (
        <p className={`text-xs ${error ? 'text-red-500 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'}`}>
          {error || helperText}
        </p>
      )}
    </div>
  );
});

Select.displayName = 'Select';
export default Select;
