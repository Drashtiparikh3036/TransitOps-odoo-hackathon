import { AlertTriangle, RefreshCcw } from 'lucide-react';
import Button from './Button.jsx';

export default function ErrorState({
  title = 'Something went wrong',
  message = 'An error occurred while loading this content. Please try again.',
  onRetry,
  className = '',
}) {
  return (
    <div className={`flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900/50 dark:bg-red-900/10 ${className}`}>
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-500">
        <AlertTriangle size={24} />
      </div>
      <h3 className="mt-4 text-base font-medium text-red-800 dark:text-red-400">
        {title}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-red-600 dark:text-red-400/80">
        {message}
      </p>
      {onRetry && (
        <Button 
          onClick={onRetry} 
          variant="danger" 
          size="sm" 
          leftIcon={<RefreshCcw size={16} />} 
          className="mt-4"
        >
          Try Again
        </Button>
      )}
    </div>
  );
}
