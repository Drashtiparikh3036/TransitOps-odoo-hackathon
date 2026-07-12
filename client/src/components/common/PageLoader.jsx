import { Loader2 } from 'lucide-react';

export default function PageLoader() {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-slate-50 dark:bg-[#0a0e1a]">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="absolute inset-0 animate-ping rounded-full bg-blue-500/20"></div>
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 dark:text-blue-500" />
        </div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Loading...</p>
      </div>
    </div>
  );
}
