import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const Input = forwardRef(({
  className = '',
  label,
  error,
  helperText,
  type = 'text',
  leftIcon,
  rightIcon,
  fullWidth = true,
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;
  
  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className={`flex flex-col gap-1.5 ${fullWidth ? 'w-full' : ''} ${className}`}>
      {label && (
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
          {label} {props.required && <span className="text-red-500">*</span>}
        </label>
      )}
      
      <div className="relative flex items-center">
        {leftIcon && (
          <div className="absolute left-3 top-0 bottom-0 flex items-center justify-center text-slate-400">
            {leftIcon}
          </div>
        )}
        
        <input
          ref={ref}
          type={inputType}
          className={`
            flex h-10 w-full rounded-lg border bg-white py-2 text-sm text-slate-900 transition-colors
            placeholder:text-slate-400
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
            disabled:cursor-not-allowed disabled:bg-slate-100 disabled:opacity-50
            dark:bg-slate-900 dark:text-white dark:border-slate-700 dark:placeholder:text-slate-500
            dark:focus-visible:ring-blue-500 dark:disabled:bg-slate-800
            ${error ? 'border-red-500 focus-visible:ring-red-500 dark:border-red-500' : 'border-slate-300 hover:border-slate-400 dark:hover:border-slate-600'}
            ${leftIcon ? 'pl-10' : 'pl-3'}
            ${rightIcon || isPassword ? 'pr-10' : 'pr-3'}
          `}
          {...props}
        />
        
        {isPassword && !rightIcon && (
          <button
            type="button"
            onClick={handleTogglePassword}
            className="absolute right-3 top-0 bottom-0 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            tabIndex={-1}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
        
        {rightIcon && !isPassword && (
          <div className="absolute right-3 top-0 bottom-0 flex items-center justify-center text-slate-400">
            {rightIcon}
          </div>
        )}
      </div>
      
      {(error || helperText) && (
        <p className={`text-xs ${error ? 'text-red-500 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'}`}>
          {error || helperText}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;
