'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Sparkles, Shield, Cpu, Flame, Lock } from 'lucide-react';
import CryptoVaultLogo from '@/components/brand/CryptoVaultLogo';

export default function PWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    // 1. Register the custom Service Worker cleanly on client mount
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    const registerSW = async () => {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        process.env.NODE_ENV === 'development' &&
          console.log('[Service Worker] Registered successfully with scope:', registration.scope);
      } catch (error) {
        process.env.NODE_ENV === 'development' &&
          console.error('[Service Worker] Registration failed:', error);
      }
    };

    if (document.readyState === 'complete') {
      registerSW();
      return () => {};
    } else {
      window.addEventListener('load', registerSW);
      return () => window.removeEventListener('load', registerSW);
    }
  }, []);

  useEffect(() => {
    // 2. Handle beforeinstallprompt event for PWA installation
    if (typeof window === 'undefined') {
      return;
    }

    let timerId: any = null;

    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);

      // Delay prompt showing to let user experience the site first (luxurious slow disclosure)
      const hasDismissed = sessionStorage.getItem('pwa-prompt-dismissed') === 'true';
      if (!hasDismissed) {
        timerId = setTimeout(() => {
          setShowPrompt(true);
        }, 6000);
      }
    };

    window.addEventListener('beforeinstallprompt', handler);

    // If already in standalone mode, hide prompt
    if (window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true) {
      setShowPrompt(false);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      if (timerId) {
        clearTimeout(timerId);
      }
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    // Trigger the native install prompt
    deferredPrompt.prompt();

    // Check user decision
    const { outcome } = await deferredPrompt.userChoice;
    process.env.NODE_ENV === 'development' &&
      console.log(`[PWA] User response to install prompt: ${outcome}`);

    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    sessionStorage.setItem('pwa-prompt-dismissed', 'true');
  };

  return (
    <AnimatePresence>
      {showPrompt && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.95 }}
          transition={{ type: 'spring', damping: 20, stiffness: 100 }}
          className="fixed bottom-24 left-4 right-4 md:left-auto md:right-8 md:w-[400px] z-[999] safe-area-bottom"
        >
          {/* Main Glassmorphic Container with Crimson Ambient Glow */}
          <div className="relative overflow-hidden rounded-3xl bg-black/60 backdrop-blur-3xl border border-white/10 shadow-[0_25px_60px_rgba(0,0,0,0.8)] p-6">

            {/* Background Laser Glow */}
            <div className="absolute -top-12 -right-12 w-40 h-40 bg-[#ff060a]/15 blur-[40px] rounded-full" />
            <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-amber-500/5 blur-[40px] rounded-full" />

            {/* Micro Calibration Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:2rem_2rem] pointer-events-none" />

            <div className="relative z-10 flex gap-5">
              {/* Left Column: Logo & Active Indicator */}
              <div className="flex flex-col items-center gap-3 flex-shrink-0">
                <div className="relative p-3 bg-black/40 rounded-2xl border border-white/10 shadow-[0_0_20px_rgba(255,6,10,0.2)]">
                  <CryptoVaultLogo size={44} />
                  {/* Miniature active pulse overlay */}
                  <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-black rounded-full flex items-center justify-center border border-white/5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ff060a] animate-pulse" />
                  </div>
                </div>

                {/* Secure Badge */}
                <div className="flex items-center gap-1 py-0.5 px-2 rounded-full bg-white/5 border border-white/5">
                  <Lock className="w-2.5 h-2.5 text-[#ff060a]" />
                  <span className="text-[7px] font-mono tracking-widest text-gray-400">PWA v2.0</span>
                </div>
              </div>

              {/* Right Column: Copy & Actions */}
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-xs font-black text-white uppercase tracking-wider">
                        Crypto Vault App
                      </h3>
                      <Sparkles className="w-3 h-3 text-amber-500 animate-pulse" />
                    </div>
                    {/* Close button */}
                    <button
                      onClick={handleDismiss}
                      className="text-gray-500 hover:text-white transition-colors"
                      aria-label="Close Install Prompt"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-[11px] text-gray-400 leading-relaxed mb-4">
                    Install our luxury standalone client directly onto your device. Enjoy high-performance offline ledger architecture, ultra-fast caching, and native biometric safety.
                  </p>
                </div>

                {/* Micro-LED Network Status */}
                <div className="flex items-center gap-1.5 mb-4 text-[8px] font-mono uppercase tracking-widest text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                  SECURE NET PROTOCOL: ACTIVE
                </div>

                {/* Luxury CTAs */}
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={handleInstall}
                    className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-gray-200 transition-all active:scale-95 shadow-[0_4px_15px_rgba(255,255,255,0.15)]"
                  >
                    <Download className="w-3.5 h-3.5 text-[#ff060a]" />
                    Install Now
                  </button>
                  <button
                    onClick={handleDismiss}
                    className="py-2 px-3.5 bg-white/5 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl border border-white/5 hover:bg-white/10 transition-all"
                  >
                    Later
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Premium Cinematic Edge Line */}
            <div className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-transparent via-[#ff060a] to-transparent w-full opacity-60" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
