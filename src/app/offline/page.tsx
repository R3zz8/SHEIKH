'use client';

import React, { useEffect, useState } from 'react';
import { WifiOff, RefreshCw, Shield, AlertTriangle } from 'lucide-react';

export default function OfflinePage() {
  const [isOnline, setIsOnline] = useState(false);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    setIsOnline(navigator.onLine);
    const onlineHandler = () => setIsOnline(true);
    const offlineHandler = () => setIsOnline(false);

    window.addEventListener('online', onlineHandler);
    window.addEventListener('offline', offlineHandler);

    return () => {
      window.removeEventListener('online', onlineHandler);
      window.removeEventListener('offline', offlineHandler);
    };
  }, []);

  const handleRetry = () => {
    setChecking(true);
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        if (navigator.onLine) {
          window.location.reload();
        } else {
          setChecking(false);
        }
      }
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans select-none">
      {/* Background Cinematic Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#ff060a]/5 blur-3xl rounded-full" />
      <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-amber-500/5 blur-3xl rounded-full" />

      {/* Decorative Technical grid lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#111_1px,transparent_1px),linear-gradient(to_bottom,#111_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30 pointer-events-none" />

      <div className="relative z-10 max-w-md w-full text-center">
        {/* Luxury Glowing Circle for Logo/Icon */}
        <div className="relative mx-auto w-24 h-24 mb-8 flex items-center justify-center rounded-full bg-black/60 border border-white/10 shadow-[0_0_30px_rgba(255,6,10,0.15)]">
          {/* Pulsing Outer Ring */}
          <div className="absolute inset-0 rounded-full border border-[#ff060a]/30 animate-ping opacity-70" style={{ animationDuration: '3s' }} />

          <WifiOff className="w-10 h-10 text-[#ff060a] animate-pulse" />
        </div>

        {/* Premium Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-4 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
          <Shield className="w-3.5 h-3.5 text-[#ff060a]" />
          <span className="text-[9px] font-black uppercase tracking-widest text-gray-300">SECURE LOCAL ENCLAVE</span>
        </div>

        {/* Typography */}
        <h1 className="text-3xl font-black uppercase tracking-wider text-white mb-2">
          System Offline
        </h1>
        <p className="text-sm text-gray-400 mb-8 max-w-sm mx-auto leading-relaxed">
          The Crypto Vault application shell remains active, but secure connections to the financial network are currently unavailable.
        </p>

        {/* Glassmorphic Details Card */}
        <div className="rounded-2xl bg-white/[0.02] border border-white/5 backdrop-blur-xl p-5 mb-8 text-left space-y-3 shadow-2xl">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">Temporary Disconnect</h4>
              <p className="text-[11px] text-gray-400 mt-1 leading-normal">
                Please check your cellular data or Wi-Fi settings. Your session data and funds remain completely secure under local cryptographic custody.
              </p>
            </div>
          </div>
        </div>

        {/* Retry Button */}
        <button
          onClick={handleRetry}
          disabled={checking}
          className="w-full flex items-center justify-center gap-2.5 py-3 px-6 bg-white text-black text-xs font-black uppercase tracking-widest rounded-xl hover:bg-gray-200 active:scale-95 transition-all shadow-[0_4px_20px_rgba(255,255,255,0.15)] disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
          {checking ? 'Reconnecting...' : 'Reconnect System'}
        </button>

        <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-6">
          Crypto Vault v2.0 • Standalone App Shell
        </p>
      </div>
    </div>
  );
}
