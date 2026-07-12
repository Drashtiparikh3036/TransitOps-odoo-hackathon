import { Loader2 } from 'lucide-react';

export default function Loader({ size = 'md', className = '', fullScreen = false }) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
    xl: 'h-16 w-16',
  };

  const LoaderComponent = (
    <div className={`flex items-center justify-center ${className}`}>
      <Loader2 className={`animate-spin text-blue-500 ${sizeClasses[size]}`} />
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-50/80 backdrop-blur-sm dark:bg-[#0a0e1a]/80">
        <div className="relative">
          <div className="absolute inset-0 animate-ping rounded-full bg-blue-500/20"></div>
          <Loader2 className={`animate-spin text-blue-500 ${sizeClasses[size]}`} />
        </div>
      </div>
    );
  }

  return LoaderComponent;
}
