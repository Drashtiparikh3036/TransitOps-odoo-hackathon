import { forwardRef } from 'react';

const Radio = forwardRef(({
  className = '',
  label,
  description,
  error,
  ...props
}, ref) => {
  return (
    <div className={`flex items-start gap-3 ${className}`}>
      <div className="flex h-5 items-center">
        <input
          type="radio"
          ref={ref}
          className={`
            h-5 w-5 appearance-none rounded-full border bg-white transition-all
            checked:border-[6px] checked:border-blue-600 checked:bg-white
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2
            disabled:cursor-not-allowed disabled:opacity-50
            dark:bg-slate-900 dark:checked:border-blue-500 dark:checked:bg-slate-900 dark:focus-visible:ring-offset-slate-900
            ${error ? 'border-red-500' : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'}
          `}
          {...props}
        />
      </div>
      
      {(label || description) && (
        <div className="flex flex-col">
          {label && (
            <label className={`text-sm font-medium ${props.disabled ? 'text-slate-400 dark:text-slate-600' : 'text-slate-700 dark:text-slate-200'} cursor-pointer`}>
              {label} {props.required && <span className="text-red-500">*</span>}
            </label>
          )}
          {description && (
            <p className={`text-xs ${props.disabled ? 'text-slate-400 dark:text-slate-600' : 'text-slate-500 dark:text-slate-400'}`}>
              {description}
            </p>
          )}
          {error && (
            <p className="mt-1 text-xs text-red-500 dark:text-red-400">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
});

Radio.displayName = 'Radio';
export default Radio;
