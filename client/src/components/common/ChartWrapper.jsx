import { ResponsiveContainer } from 'recharts';
import Loader from './Loader.jsx';
import ErrorState from './ErrorState.jsx';
import EmptyState from './EmptyState.jsx';
import { BarChart3 } from 'lucide-react';

export default function ChartWrapper({
  children,
  isLoading = false,
  error = null,
  isEmpty = false,
  height = 300,
  minHeight = 300,
  onRetry,
  emptyMessage = "No data available for this chart.",
}) {
  if (isLoading) {
    return (
      <div 
        className="flex w-full items-center justify-center rounded-xl border border-slate-100 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/20"
        style={{ height, minHeight }}
      >
        <Loader size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ height, minHeight }} className="flex flex-col justify-center">
        <ErrorState 
          title="Chart Error" 
          message={typeof error === 'string' ? error : "Failed to load chart data."} 
          onRetry={onRetry} 
        />
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div style={{ height, minHeight }} className="flex flex-col justify-center">
        <EmptyState 
          icon={BarChart3}
          title="No Data"
          description={emptyMessage}
        />
      </div>
    );
  }

  return (
    <div style={{ height, minHeight }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </div>
  );
}
