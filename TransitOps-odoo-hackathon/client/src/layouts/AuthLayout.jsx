import { Outlet } from 'react-router-dom';
import { Truck, ShieldCheck, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AuthLayout() {
  return (
    <div className="relative min-h-screen w-full bg-[#030712] flex items-center justify-center p-4 md:p-6 overflow-hidden">
      
      {/* Ambient Radial Glow Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-600/10 blur-[120px] pointer-events-none luxury-glow-1"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/15 blur-[120px] pointer-events-none luxury-glow-2"></div>
      <div className="absolute top-[40%] left-[50%] translate-x-[-50%] translate-y-[-50%] w-[35%] h-[35%] rounded-full bg-violet-600/10 blur-[100px] pointer-events-none luxury-glow-3"></div>

      {/* Futuristic Background Grid Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none" 
        style={{ 
          backgroundImage: `
            linear-gradient(to right, #ffffff 1px, transparent 1px),
            linear-gradient(to bottom, #ffffff 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px'
        }}
      ></div>

      {/* Main Luxury Glass Container */}
      <motion.div 
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-5xl min-h-[600px] grid grid-cols-1 lg:grid-cols-12 rounded-[2.5rem] border border-white/[0.08] backdrop-blur-2xl bg-slate-950/40 shadow-[0_24px_80px_rgba(0,0,0,0.6)] overflow-hidden"
      >
        {/* Left Presentation Panel */}
        <div className="relative lg:col-span-5 hidden lg:flex flex-col justify-between p-12 overflow-hidden border-r border-white/[0.06] luxury-info-panel">
          {/* Subtle overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-blue-600/25 via-transparent to-indigo-950/40 z-0"></div>
          
          {/* Animated glow light source inside panel */}
          <div className="absolute -top-20 -left-20 w-60 h-60 rounded-full bg-blue-500/20 blur-[80px] pointer-events-none"></div>

          {/* Header/Logo section */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-[0_0_20px_rgba(59,130,246,0.3)]">
              <Truck size={20} className="text-white" />
            </div>
            <span className="text-sm font-bold tracking-widest bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              TRANSITOPS
            </span>
          </div>

          {/* Core Content */}
          <div className="relative z-10 my-auto py-8">
            <h1 className="text-4xl font-extrabold tracking-tight text-white leading-tight mb-4">
              Intelligent <br />
              <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-white bg-clip-text text-transparent">
                Fleet Logistics
              </span>
            </h1>
            <p className="text-slate-400 text-sm leading-relaxed max-w-md">
              A high-precision operating platform for real-time dispatch, active telemetry, automated expense cycles, and diagnostic analytics.
            </p>

            {/* Micro badges / luxury details */}
            <div className="mt-8 space-y-3">
              <div className="flex items-center gap-3 text-xs text-slate-300">
                <div className="flex h-6 w-6 items-center justify-center rounded-md bg-white/[0.04] border border-white/[0.08]">
                  <ShieldCheck size={13} className="text-blue-400" />
                </div>
                <span>Enterprise Grade Security & Compliance</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-300">
                <div className="flex h-6 w-6 items-center justify-center rounded-md bg-white/[0.04] border border-white/[0.08]">
                  <Zap size={13} className="text-indigo-400" />
                </div>
                <span>Sub-second Synchronization engine</span>
              </div>
            </div>
          </div>

          {/* Footer Copyright */}
          <div className="relative z-10 text-xs text-slate-500 font-light">
            © 2026 TransitOps Inc. All rights reserved.
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 flex flex-col justify-center p-8 sm:p-12 md:p-16 bg-slate-950/20 luxury-form-container">
          <div className="mx-auto w-full max-w-md">
            <Outlet />
          </div>
        </div>

      </motion.div>
    </div>
  );
}

