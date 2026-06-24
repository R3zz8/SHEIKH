import React from 'react';

export function SystemHealth() {
  return (
    <div className="h-14 border-b border-white/5 bg-[#090909]/50 backdrop-blur-md flex items-center px-8 justify-between shrink-0">
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white/40">Network: <span className="text-emerald-500/80">OPTIMAL</span></span>
        </div>
        <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white/40">Database: <span className="text-emerald-500/80">SYNCED</span></span>
        </div>
        <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white/40">Security: <span className="text-emerald-500/80">ENFORCED</span></span>
        </div>
      </div>

      <div className="hidden md:flex items-center gap-4">
          <div className="flex flex-col items-end">
              <span className="text-[9px] font-black uppercase tracking-widest text-primary italic">Enterprise Node: Alpha-1</span>
              <span className="text-[8px] font-bold text-white/20 uppercase tracking-tighter">Authorized Session: Admin</span>
          </div>
          <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
              <span className="text-[10px] font-black text-primary">CV</span>
          </div>
      </div>
    </div>
  );
}
