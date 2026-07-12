import { Outlet } from 'react-router-dom';
import { Truck } from 'lucide-react';

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-[#0a0e1a]">
      <div className="hidden w-1/2 flex-col items-center justify-center bg-blue-600 p-12 text-white lg:flex relative overflow-hidden">
        {/* Background Decorative Pattern */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>
        
        <div className="relative z-10 max-w-lg text-center animate-fade-in">
          <div className="mb-8 flex justify-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md shadow-xl border border-white/30">
              <Truck size={48} className="text-white" />
            </div>
          </div>
          <h1 className="mb-6 text-4xl font-bold leading-tight">
            Enterprise Fleet Management System
          </h1>
          <p className="text-lg text-blue-100">
            Streamline your logistics, monitor vehicles in real-time, and manage drivers efficiently with FleetOps.
          </p>
        </div>
      </div>

      <div className="flex w-full flex-col justify-center px-4 py-12 sm:px-6 lg:w-1/2 lg:px-20 xl:px-24 bg-white dark:bg-[#111827]">
        <div className="mx-auto w-full max-w-sm lg:w-96 animate-slide-left">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
